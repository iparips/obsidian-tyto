import { describe, expect, it, vi } from 'vitest'
import { EngineFactory } from '../engine-factory'
import { PluginScope } from '../plugin-scope'
import { ChatMessage } from '../../model/providers/models/chat-message'
import { ChatProvider, Today, DateMessage } from '../../model'
import { Outcomes } from '../../shared/models/outcome'
import { FakeApp } from '../../testUtils/evals/run/fake-app'
import { DailyNotesSettings } from '../../testUtils/evals/vault/daily-notes-settings'
import { EvalSettings } from '../../testUtils/evals/run/eval-settings'
import { anEvalCase } from '../../testUtils/evals/eval-case-builder'
import { aTextTurn, aToolCall, aToolTurn } from '../../testUtils/builders'
import { SessionRepository, SilentTurnProgressPublisher } from '../../engine'
import { TranscriptRepository } from '../../session'

const NOTE = 'note.md'
const PINNED = new Date(2026, 10, 19, 9)

const dailyNotes = (): DailyNotesSettings => {
  const attempt = DailyNotesSettings.parse('')
  if (attempt.hasFailed()) throw new Error(attempt.message)
  return attempt.value
}

const YESTERDAY_NOTE = '1 - Journal/Weekly/Week-47/11-18-Wed.md'

const aPinnedApp = (withDailyNotes: boolean): FakeApp => {
  const app = FakeApp.forCase(
    new Map([[NOTE, { content: '# Note\n', mtime: 0 }]]),
    anEvalCase({ target: NOTE }),
    () => PINNED,
    dailyNotes(),
  )
  if (withDailyNotes)
    app.vault.withDailyNotesFormat('[Week-]WW/MM-DD-ddd').withNote(YESTERDAY_NOTE, '')
  return app
}

// Asks resolve_date for yesterday, then replies.
const aYesterdayResolvingModel = () => {
  const complete = vi.fn<ChatProvider['complete']>()
  complete
    .mockResolvedValueOnce(
      Outcomes.success(aToolTurn(aToolCall('resolve_date', { phrase: 'yesterday' }))),
    )
    .mockResolvedValue(Outcomes.success(aTextTurn('done')))
  return complete
}

const buildEngine = (factory: EngineFactory, app: FakeApp, completeFn: ChatProvider['complete']) =>
  factory.build(
    { complete: completeFn },
    new SilentTurnProgressPublisher(),
    {},
    {
      sessions: new SessionRepository(app.vault.getFileByPath(NOTE)),
      transcript: new TranscriptRepository(),
    },
  )

const runTurn = async (
  buildFactoryFn: (scope: PluginScope) => EngineFactory,
  withDailyNotes = false,
  searchOnAfterBuild = false,
) => {
  const app = aPinnedApp(withDailyNotes)
  const complete = aYesterdayResolvingModel()
  let settings = EvalSettings.build(anEvalCase({ target: NOTE }), 'some-model')
  if (searchOnAfterBuild) settings = { ...settings, searchEnabled: false }
  const engine = buildEngine(
    buildFactoryFn(new PluginScope(app.asApp(), () => settings)),
    app,
    complete,
  )
  if (searchOnAfterBuild) settings = { ...settings, searchEnabled: true }
  await engine.processUtterance('what was yesterday')
  return complete.mock.calls[1][0]
}

const dateLineOf = (sent: readonly ChatMessage[]): string | undefined =>
  sent.find((message) => message.content.startsWith('Today is '))?.content.split('\n')[0]

describe('EngineFactory', () => {
  describe('build', () => {
    it('resolves dates and builds the date message against the clock it was given', async () => {
      const sent = await runTurn((scope) => new EngineFactory(scope, () => PINNED))

      expect(dateLineOf(sent)).toBe(
        'Today is 2026-11-19 (Thursday), in week 47, which began Monday 2026-11-16.',
      )
      expect(
        sent
          .filter((message) => message.isToolResult())
          .map((m) => m.content.includes('2026-11-18')),
      ).toEqual([true])
    })

    it('reads the daily-notes format and finds the day note for resolve_date', async () => {
      const sent = await runTurn((scope) => new EngineFactory(scope, () => PINNED), true)

      expect(
        sent
          .filter((message) => message.isToolResult())
          .map((message) => message.content.endsWith(`Its daily note is ${YESTERDAY_NOTE}.`)),
      ).toEqual([true])
    })

    describe('when search is turned on after the engine is built', () => {
      it('names the day note in the resolve_date result, so TurnOpener read the format live', async () => {
        const sent = await runTurn((scope) => new EngineFactory(scope, () => PINNED), true, true)

        expect(
          sent
            .filter((message) => message.isToolResult())
            .map((message) => message.content.endsWith(`Its daily note is ${YESTERDAY_NOTE}.`)),
        ).toEqual([true])
      })
    })

    it('uses the system clock when given none', async () => {
      const sent = await runTurn((scope) => new EngineFactory(scope))

      expect(dateLineOf(sent)).toBe(DateMessage.build(Today.of()).content.split('\n')[0])
    })
  })
})
