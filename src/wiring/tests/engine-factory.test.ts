import { describe, expect, it, vi } from 'vitest'
import { EngineFactory } from '../engine-factory'
import { PluginScope } from '../plugin-scope'
import { TurnProgressPublisher } from '../../engine/turn-progress-publisher'
import { ChatMessage, ChatProvider } from '../../model/providers/types'
import { Outcomes } from '../../shared/models/outcome'
import { Today } from '../../model/today'
import { DateMessage } from '../../model/prompt/date-message'
import { FakeApp } from '../../testUtils/evals/run/fake-app'
import { DailyNotesSettings } from '../../testUtils/evals/vault/daily-notes-settings'
import { EvalSettings } from '../../testUtils/evals/run/eval-settings'
import { anEvalCase } from '../../testUtils/evals/eval-case-builder'
import { aTextTurn, aToolCall, aToolTurn } from '../../testUtils/builders'

const NOTE = 'note.md'
const PINNED = new Date(2026, 10, 19, 9)

const dailyNotes = (): DailyNotesSettings => {
  const attempt = DailyNotesSettings.parse('')
  if (attempt.hasFailed()) throw new Error(attempt.message)
  return attempt.value
}

const YESTERDAY_NOTE = '1 - Journal/Weekly/Week-47/11-18-Wed.md'

const runTurn = async (
  factoryOf: (scope: PluginScope) => EngineFactory,
  withDailyNotes = false,
) => {
  const evalCase = anEvalCase({ target: NOTE })
  const app = FakeApp.forCase(
    new Map([[NOTE, { content: '# Note\n', mtime: 0 }]]),
    evalCase,
    () => PINNED,
    dailyNotes(),
  )
  if (withDailyNotes)
    app.vault.withDailyNotesFormat('[Week-]WW/MM-DD-ddd').withNote(YESTERDAY_NOTE, '')
  const complete = vi.fn<ChatProvider['complete']>()
  complete
    .mockResolvedValueOnce(
      Outcomes.success(aToolTurn(aToolCall('resolve_date', { phrase: 'yesterday' }))),
    )
    .mockResolvedValue(Outcomes.success(aTextTurn('done')))
  const engine = factoryOf(
    new PluginScope(app.asApp(), () => EvalSettings.build(evalCase, 'some-model')),
  ).build({ complete }, app.vault.getFileByPath(NOTE), TurnProgressPublisher.silent())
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

    it('uses the system clock when given none', async () => {
      const sent = await runTurn((scope) => new EngineFactory(scope))

      expect(dateLineOf(sent)).toBe(DateMessage.build(Today.of()).content.split('\n')[0])
    })
  })
})
