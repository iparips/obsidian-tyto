import { describe, expect, it, vi } from 'vitest'
import { HarnessToolsService } from '../tools/harness-tools-service'
import { AgentsMdRepository } from '../../agents'
import { ChatMessage } from '../../model/providers/models/chat-message'
import { ChatProvider } from '../../model'
import { Outcomes } from '../../shared/models/outcome'
import { FakeVault } from '../../testUtils/obsidian/fake-vault'
import { FakeEditor } from '../../testUtils/obsidian/fake-editor'
import { FakeNoteLocator } from '../../testUtils/fake-note-locator'
import { aSession, aTextTurn } from '../../testUtils/builders'
import { anEngine } from '../../testUtils/engine/engine-builders'
import { aHarness } from '../../testUtils/engine/harness-builder'

const harnessClockedAt = (now: Date): HarnessToolsService => aHarness({ nowFn: () => now })

describe('EditEngine', () => {
  describe('when the model is asked', () => {
    it('sends a date message naming the day the harness clock gives', async () => {
      const complete = vi.fn<ChatProvider['complete']>()
      complete.mockResolvedValue(Outcomes.success(aTextTurn('done')))
      const engine = anEngine(
        { complete },
        {
          sessions: aSession(),
          noteLocator: new FakeNoteLocator().withOpenNote('note.md', new FakeEditor('# Note\n')),
          agentsMdRepository: new AgentsMdRepository(new FakeVault().asVault()),
          harnessToolsService: harnessClockedAt(new Date(2026, 10, 19, 9)),
        },
      )

      await engine.processUtterance('what day is it')

      const sent: ChatMessage[] = complete.mock.calls[0][0]
      expect(
        sent
          .filter((message) => message.content.startsWith('Today is '))
          .map((message) => message.content.split('\n')[0]),
      ).toEqual(['Today is 2026-11-19 (Thursday), in week 47, which began Monday 2026-11-16.'])
    })
  })
})
