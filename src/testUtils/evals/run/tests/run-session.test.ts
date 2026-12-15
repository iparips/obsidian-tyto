import { beforeEach, describe, expect, it, vi } from 'vitest'
import { TurnDriver } from '../turn-driver'
import { ChatMessage, ChatProvider, ChatTurn } from '../../../../model/providers/types'
import { Outcomes } from '../../../../shared/models/outcome'
import { aTextTurn, aToolCall, aToolTurn } from '../../../builders'
import { anEvalCase } from '../../eval-case-builder'
import { SUITE_RUN, TARGET, sampleVault } from './run-fixtures'

const NO_NOTE = 'No note is open'

// RunSession is driven through TurnDriver, which builds one per run.
describe('RunSession', () => {
  let complete: ReturnType<typeof vi.fn<ChatProvider['complete']>>

  beforeEach(() => {
    complete = vi.fn<ChatProvider['complete']>()
  })

  const respondsWith = (...turns: ChatTurn[]) => {
    turns.forEach((turn) => complete.mockResolvedValueOnce(Outcomes.success(turn)))
    complete.mockResolvedValue(Outcomes.success(aTextTurn('done')))
  }

  const drive = (fields: Parameters<typeof anEvalCase>[0]) =>
    new TurnDriver(sampleVault(), { complete }, SUITE_RUN).drive(anEvalCase(fields))

  const namesNoNoteAt = (call: number): boolean =>
    complete.mock.calls[call][0].some((message: ChatMessage) => message.content.includes(NO_NOTE))

  describe('when the case gives editor text over its target', () => {
    it("records the editor text as the target's note before the run", async () => {
      respondsWith()

      const record = await drive({
        target: TARGET,
        editorText: '# 11-19-Thu\n\n## Log\n- unsaved\n',
      })

      expect(record.notesBefore.get(TARGET)).toBe('# 11-19-Thu\n\n## Log\n- unsaved\n')
    })
  })

  describe('when the case gives no target', () => {
    it('drives the turn with no note bound', async () => {
      respondsWith()

      await drive({ target: null })

      expect(namesNoNoteAt(0)).toBe(true)
    })
  })

  describe('when a command opens a file that is not markdown', () => {
    it("unbinds the session, so the next turn's request names no note", async () => {
      respondsWith(
        aToolTurn(aToolCall('run_command', { command_id: 'app:open-plan', applicable_skills: [] })),
      )

      await drive({
        target: TARGET,
        utterances: ['open the plan', 'add a line'],
        commands: [
          { id: 'app:open-plan', name: 'Open plan', opens: 'Projects/plan.pdf', creates: '' },
        ],
      })

      expect([namesNoNoteAt(0), namesNoNoteAt(2)]).toEqual([false, true])
    })
  })
})
