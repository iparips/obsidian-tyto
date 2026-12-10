import { beforeEach, describe, expect, it, vi } from 'vitest'
import { TurnDriver } from '../turn-driver'
import { SampleVault } from '../../vault/sample-vault'
import { ChatMessage, ChatProvider, ChatTurn, ToolSchema } from '../../../../model/providers/types'
import { Outcomes } from '../../../../shared/models/outcome'
import { aTextTurn, aToolCall, aToolTurn } from '../../../builders'
import { anEvalCase } from '../../eval-case-builder'

const TARGET = 'Journal/11-19-Thu.md'
const DAILY_TODAY = 'Journal/11-19-Thu.md'
const OTHER = 'Projects/garden.md'
const VERSION = '0.5.6, eval at abc1234'

const sampleVault = (): SampleVault => {
  const notes: Record<string, string> = {
    [TARGET]: '# 11-19-Thu\n\n## Log\n',
    [OTHER]: '# Garden\n',
    '0 - Meta/Skills/lists/SKILL.md':
      '---\nname: lists\ndescription: How to add to a list.\n---\nbody',
    '0 - Meta/Skills/journal/SKILL.md':
      '---\nname: journal\ndescription: How to write a journal.\n---\nbody',
  }
  const files = Object.fromEntries(
    Object.entries(notes).map(([path, text]) => [`/evals/vault/${path}`, text]),
  )
  files['/evals/vault/.obsidian/daily-notes.json'] = JSON.stringify({
    folder: 'Journal',
    format: 'MM-DD-ddd',
  })
  const modified = Object.keys(notes)
    .map((path) => `'${path}': '2026-11-18T10:00'`)
    .join('\n')
  const attempt = SampleVault.fromFiles(files, modified)
  if (attempt.hasFailed()) throw new Error(attempt.message)
  return attempt.value
}

describe('TurnDriver', () => {
  let complete: ReturnType<typeof vi.fn<ChatProvider['complete']>>

  beforeEach(() => {
    complete = vi.fn<ChatProvider['complete']>()
  })

  const respondsWith = (...turns: ChatTurn[]) => {
    turns.forEach((turn) => complete.mockResolvedValueOnce(Outcomes.success(turn)))
    complete.mockResolvedValue(Outcomes.success(aTextTurn('done')))
  }

  const drive = (fields: Parameters<typeof anEvalCase>[0] = {}) =>
    new TurnDriver(sampleVault(), { complete }, VERSION).drive(
      anEvalCase({ target: TARGET, ...fields }),
    )

  const sentAt = (call: number): ChatMessage[] => complete.mock.calls[call][0]
  const toolsAt = (call: number): string[] =>
    (complete.mock.calls[call][1] as ToolSchema[]).map((schema) => schema.name)
  const systemPromptAt = (call: number): string => sentAt(call)[0].content

  describe('drive', () => {
    it('leaves an edit to the target in notesAfter', async () => {
      respondsWith(
        aToolTurn(
          aToolCall('insert_text', {
            anchor_text: '## Log',
            position: 'after',
            content: '\n- walked',
            applicable_skills: [],
          }),
        ),
      )

      const record = await drive()

      expect(record.notesAfter.get(TARGET)).toBe('# 11-19-Thu\n\n## Log\n- walked\n')
    })

    it('builds the transcript with the Plugin row it was given', async () => {
      respondsWith()

      const record = await drive()

      expect(record.transcript).toContain(VERSION)
    })

    // The open note is a fair source with no search, and the answer sits inside its turn's entries.
    it('records the answer as the panel published it, sources completed', async () => {
      respondsWith(
        aToolTurn(
          aToolCall('answer_from_search', {
            answer: 'Nothing logged yet.',
            sources: ['Journal/11-19-Thu'],
          }),
        ),
      )

      const record = await drive()

      expect(record.answers).toEqual([{ text: 'Nothing logged yet.', sources: [TARGET] }])
    })

    it('answers resolve_date with the pinned date', async () => {
      respondsWith(aToolTurn(aToolCall('resolve_date', { phrase: 'yesterday' })))

      const record = await drive()

      expect(record.calls[0].result).toContain('2026-11-18')
    })

    it('sends a date message naming the pinned date', async () => {
      respondsWith()

      await drive()

      expect(sentAt(0).some((message) => message.content.startsWith('Today is 2026-11-19'))).toBe(
        true,
      )
    })

    it('offers the search tools, since the settings enable search', async () => {
      respondsWith()

      await drive()

      expect(toolsAt(0)).toContain('glob_notes')
    })

    it('lists the sample vault skills in the prompt', async () => {
      respondsWith()

      await drive()

      expect([
        systemPromptAt(0).includes('How to add to a list.'),
        systemPromptAt(0).includes('How to write a journal.'),
      ]).toEqual([true, true])
    })

    it('offers run_command listing daily-notes and any declared command', async () => {
      respondsWith()

      await drive({
        commands: [{ id: 'app:open-garden', name: 'Open garden', opens: OTHER, creates: null }],
      })

      expect([
        toolsAt(0).includes('run_command'),
        systemPromptAt(0).includes('daily-notes'),
        systemPromptAt(0).includes('app:open-garden'),
      ]).toEqual([true, true, true])
    })

    it('retargets the session when a command opens a note, as the plugin does', async () => {
      respondsWith(
        aToolTurn(
          aToolCall('run_command', { command_id: 'app:open-garden', applicable_skills: [] }),
        ),
      )

      await drive({
        commands: [{ id: 'app:open-garden', name: 'Open garden', opens: OTHER, creates: null }],
      })

      expect(
        sentAt(1).some((message) => message.isSystem() && message.content.includes(OTHER)),
      ).toBe(true)
    })

    it('counts the model calls as turn steps', async () => {
      respondsWith(aToolTurn(aToolCall('resolve_date', { phrase: 'yesterday' })))

      expect((await drive()).turnSteps).toBe(2)
    })

    it('cancels a run past its time limit and marks it timed out', async () => {
      complete.mockImplementation(
        (_messages, _tools, signal) =>
          new Promise((resolve) =>
            signal?.addEventListener('abort', () => resolve(Outcomes.cancelled('chat'))),
          ),
      )

      const record = await new TurnDriver(sampleVault(), { complete }, VERSION, 10).drive(
        anEvalCase({ target: TARGET }),
      )

      expect(record.timedOut).toBe(true)
    })

    it('leaves a run inside its time limit not timed out', async () => {
      respondsWith()

      expect((await drive()).timedOut).toBe(false)
    })

    it('starts two drives of one case from the same vault', async () => {
      const edit = () =>
        aToolTurn(
          aToolCall('insert_text', {
            anchor_text: '## Log',
            position: 'after',
            content: '\n- x',
            applicable_skills: [],
          }),
        )
      const driver = new TurnDriver(sampleVault(), { complete }, VERSION)
      complete
        .mockResolvedValueOnce(Outcomes.success(edit()))
        .mockResolvedValueOnce(Outcomes.success(aTextTurn('done')))
        .mockResolvedValueOnce(Outcomes.success(edit()))
        .mockResolvedValueOnce(Outcomes.success(aTextTurn('done')))

      await driver.drive(anEvalCase({ target: TARGET }))
      const second = await driver.drive(anEvalCase({ target: TARGET }))

      expect(second.notesBefore.get(DAILY_TODAY)).toBe('# 11-19-Thu\n\n## Log\n')
    })

    it('records one turn equal to the run for a single utterance', async () => {
      respondsWith(aToolTurn(aToolCall('resolve_date', { phrase: 'yesterday' })))

      const record = await drive()

      expect(record.turns).toEqual([
        {
          calls: record.calls,
          turnSteps: record.turnSteps,
          result: record.result,
          answers: record.answers,
        },
      ])
    })

    describe('when the case gives two utterances', () => {
      const TWO = { utterances: ['what day was yesterday', 'and the day before'] }

      it('sends the second in the same session, seeing the first reply', async () => {
        respondsWith(aTextTurn('It was Wednesday.'))

        await drive(TWO)

        expect(sentAt(1).some((message) => message.content === 'It was Wednesday.')).toBe(true)
      })

      it('records each turn apart and the run over both', async () => {
        respondsWith(
          aToolTurn(aToolCall('resolve_date', { phrase: 'yesterday' })),
          aTextTurn('It was Wednesday.'),
        )

        const record = await drive(TWO)

        expect({
          turns: record.turns.map((turn) => ({
            calls: turn.calls.map((call) => call.name),
            turnSteps: turn.turnSteps,
            reply: turn.result.outcome.succeeded() && turn.result.outcome.value,
          })),
          calls: record.calls.map((call) => call.name),
          turnSteps: record.turnSteps,
          result: record.result,
        }).toEqual({
          turns: [
            { calls: ['resolve_date'], turnSteps: 2, reply: 'It was Wednesday.' },
            { calls: [], turnSteps: 1, reply: 'done' },
          ],
          calls: ['resolve_date'],
          turnSteps: 3,
          result: record.turns[1].result,
        })
      })

      it('runs no second turn after a first that fails', async () => {
        complete.mockResolvedValueOnce(Outcomes.failure('chat', 'API responded 500'))

        const record = await drive(TWO)

        expect([complete.mock.calls.length, record.turns.length]).toEqual([1, 1])
      })
    })
  })
})
