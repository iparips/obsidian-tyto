import { describe, expect, it, vi } from 'vitest'
import { App } from 'obsidian'
import { HarnessToolsService } from '../tools/harness-tools-service'
import { DateToolService } from '../tools/date-tool-service'
import { ObsidianCommandCatalogue } from '../../commands/obsidian-command-catalogue'
import { ObsidianCommandRegistry } from '../../commands/obsidian-command-registry'
import { ObsidianCommandRunner } from '../../commands/obsidian-command-runner'
import { OpenedNoteWait } from '../../commands/opened-note-wait'
import { AllowList } from '../../commands/allow-list'
import { NoteGlob } from '../../search/note-glob'
import { NoteGrep } from '../../search/note-grep'
import { TagReader } from '../../search/tag-reader'
import { NoteReader } from '../../search/note-reader'
import { SearchToolsService } from '../tools/search-tools-service'
import { AgentsMdRepository } from '../../agents/agents-md-repository'
import { ChatMessage, ChatProvider } from '../../model/providers/types'
import { Outcomes } from '../../shared/models/outcome'
import { FakeVault } from '../../testUtils/fake-vault'
import { FakeEditor } from '../../testUtils/fake-editor'
import { FakeNoteLocator } from '../../testUtils/fake-note-locator'
import { aSession, aTextTurn, anEngine } from '../../testUtils/builders'

const harnessClockedAt = (now: Date): HarnessToolsService => {
  const app = {} as App
  const catalogue = new ObsidianCommandCatalogue(
    new ObsidianCommandRegistry(app),
    new AllowList([]),
  )
  const vault = new FakeVault().asVault()
  return new HarnessToolsService(
    new ObsidianCommandRunner(
      app,
      catalogue,
      new OpenedNoteWait(app),
      new ObsidianCommandRegistry(app),
    ),
    new NoteReader(vault),
    catalogue,
    true,
    new SearchToolsService(
      new NoteGlob(vault),
      new NoteGrep(vault),
      new TagReader(vault, new FakeVault().asMetadataCache()),
    ),
    new DateToolService(() => now),
  )
}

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
