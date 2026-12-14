import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { SessionRepository } from '../session-repository'
import { TurnProgressPublisher } from '../turn-progress-publisher'
import { Outcomes } from '../../shared/models/outcome'
import { ChatProvider } from '../../model'
import { AgentsMdRepository } from '../../agents'
import { FakeEditor } from '../../testUtils/obsidian/fake-editor'
import { FakeVault } from '../../testUtils/obsidian/fake-vault'
import { FakeNoteLocator } from '../../testUtils/fake-note-locator'
import { aSession, aTextTurn, aToolCall, aToolTurn, stepTextOf } from '../../testUtils/builders'
import { ToolCall } from '../../model/providers/models/tool-call'
import { anEngine } from '../../testUtils/engine/engine-builders'
import { aSearchingHarness } from '../../testUtils/engine/harness-builder'

const THU = 'Journal/10-22-Thu.md'
const FRI = 'Journal/10-23-Fri.md'
const SAT = 'Journal/10-24-Sat.md'

describe('EditEngine', () => {
  let complete: Mock<ChatProvider['complete']>
  let vault: FakeVault
  let sessions: SessionRepository
  let steps: string[]

  beforeEach(() => {
    vi.clearAllMocks()
    complete = vi.fn()
    vault = new FakeVault()
      .withNote(THU, 'grateful for the walk')
      .withNote(FRI, 'a long day')
      .withNote(SAT, 'grateful for the sun')
    sessions = aSession()
    steps = []
  })

  const runTurnCalling = async (call: ToolCall) => {
    complete.mockResolvedValueOnce(Outcomes.success(aToolTurn(call)))
    complete.mockResolvedValue(Outcomes.success(aTextTurn('done')))
    await anEngine(
      { complete },
      {
        sessions,
        noteLocator: new FakeNoteLocator().withOpenNote('note.md', new FakeEditor('# Note')),
        vault,
        agentsMdRepository: new AgentsMdRepository(new FakeVault().asVault()),
        harnessToolsService: aSearchingHarness(vault),
        progress: new TurnProgressPublisher(
          () => undefined,
          () => undefined,
          () => undefined,
          () => undefined,
          () => undefined,
          () => undefined,
          (step) => steps.push(stepTextOf(step)),
        ),
      },
    ).processUtterance('what were my highlights')
  }

  describe('publishFurtherProgressLines', () => {
    it('lists three Read steps, in the order sent, for a read_note of three notes', async () => {
      await runTurnCalling(aToolCall('read_note', { paths: [SAT, THU, FRI] }))

      expect(steps).toEqual([`Read: ${SAT}`, `Read: ${THU}`, `Read: ${FRI}`])
    })

    it('lists one Read step, as before, for a read_note of one note', async () => {
      await runTurnCalling(aToolCall('read_note', { paths: [THU] }))

      expect(steps).toEqual([`Read: ${THU}`])
    })

    it('lists one Grepped step, as before, for a grep', async () => {
      await runTurnCalling(aToolCall('grep_notes', { pattern: 'grateful' }))

      expect(steps).toEqual(['Grepped: grateful in the whole vault — 2 notes'])
    })
  })
})
