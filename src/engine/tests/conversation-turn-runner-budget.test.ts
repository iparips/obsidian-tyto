import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { App } from 'obsidian'
import { EditEngine } from '../edit-engine'
import { Outcomes } from '../../shared/models/outcome'
import { TurnProgressPublisher } from '../turn-progress-publisher'
import { AgentsMdRepository } from '../../agents/agents-md-repository'
import { FakeVault } from '../../testUtils/fake-vault'
import { ChatMessage, ChatProvider } from '../../model/providers/types'
import { aSession, aTextTurn, aToolCall, aToolTurn, anEngine } from '../../testUtils/builders'
import { FakeEditor } from '../../testUtils/fake-editor'
import { FakeNoteLocator } from '../../testUtils/fake-note-locator'
import { HarnessToolsService } from '../tools/harness-tools-service'
import { ObsidianCommandRunner } from '../../commands/obsidian-command-runner'
import { ObsidianCommandCatalogue } from '../../commands/obsidian-command-catalogue'
import { ObsidianCommandRegistry } from '../../commands/obsidian-command-registry'
import { OpenedNoteWait } from '../../commands/opened-note-wait'
import { AllowList } from '../../commands/allow-list'
import { NoteReader } from '../../search/note-reader'
import { NoteGlob } from '../../search/note-glob'
import { NoteGrep } from '../../search/note-grep'
import { TagReader } from '../../search/tag-reader'
import { SearchToolsService } from '../tools/search-tools-service'
import { DateToolService } from '../tools/date-tool-service'

const FOUND = 'Quotes/roofing.md'

// The budget is read off the turn's counter before each ask, so what a request
// states is what the steps before it were charged. Driven from the engine
// because the count lives in the runner and the message in the prompt.
describe('ConversationTurnRunner budget', () => {
  let complete: Mock<ChatProvider['complete']>
  let runningLow: Mock<(text: string) => void>
  let engine: EditEngine

  const aSearchingHarness = (vault: FakeVault): HarnessToolsService =>
    new HarnessToolsService(
      new ObsidianCommandRunner(
        {} as App,
        new ObsidianCommandCatalogue(new ObsidianCommandRegistry({} as App), new AllowList([])),
        new OpenedNoteWait({} as App),
        new ObsidianCommandRegistry({} as App),
      ),
      new NoteReader(vault.asVault()),
      new ObsidianCommandCatalogue(new ObsidianCommandRegistry({} as App), new AllowList([])),
      true,
      new SearchToolsService(
        new NoteGlob(vault.asVault()),
        new NoteGrep(vault.asVault()),
        new TagReader(vault.asVault(), vault.asMetadataCache()),
      ),
      new DateToolService(),
    )

  beforeEach(() => {
    vi.clearAllMocks()
    complete = vi.fn()
    runningLow = vi.fn()
    const vault = new FakeVault().withNote(FOUND, 'the roofing quote came to 12k')
    engine = anEngine(
      { complete },
      {
        sessions: aSession(),
        noteLocator: new FakeNoteLocator().withOpenNote('note.md', new FakeEditor('# Budget')),
        agentsMdRepository: new AgentsMdRepository(new FakeVault().asVault()),
        harnessToolsService: aSearchingHarness(vault),
        vault,
        progress: new TurnProgressPublisher(
          () => undefined,
          () => undefined,
          () => undefined,
          () => undefined,
          () => undefined,
          runningLow,
        ),
      },
    )
  })

  const budgetSent = (step: number): string[] =>
    complete.mock.calls[step][0]
      .filter((message: ChatMessage) => message.content.startsWith('This turn has'))
      .map((message: ChatMessage) => message.content)

  const firstLineOfBudgetSent = (step: number): string[] =>
    budgetSent(step).map((content) => content.split('\n')[0])

  // A distinct phrase each time, since a repeated call ends the turn.
  const aDateCall = (daysAgo: number) =>
    Outcomes.success(aToolTurn(aToolCall('resolve_date', { phrase: `${daysAgo} days ago` })))

  const resolvesDateTimes = (times: number): void =>
    Array.from({ length: times }).forEach((_, daysAgo) =>
      complete.mockResolvedValueOnce(aDateCall(daysAgo + 1)),
    )

  describe('runTurnStep', () => {
    it('states the whole allowance in the first request of a turn', async () => {
      complete.mockResolvedValueOnce(Outcomes.success(aTextTurn('ok')))

      await engine.processUtterance('what day is it')

      expect(firstLineOfBudgetSent(0)).toEqual([
        'This turn has 20 of its 20 calls left. The first tool call in a reply costs 1, and each further call in the same reply costs 0.5, so batch the calls you already know you need.',
      ])
    })

    it('states fourteen of twenty in the seventh request, after six single calls', async () => {
      resolvesDateTimes(6)
      complete.mockResolvedValueOnce(Outcomes.success(aTextTurn('ok')))

      await engine.processUtterance('what day is it')

      expect(firstLineOfBudgetSent(6)[0]).toContain('This turn has 14 of its 20 calls left.')
    })

    describe('when the spend crosses the running-low threshold', () => {
      beforeEach(() => {
        resolvesDateTimes(17)
        complete.mockResolvedValueOnce(aDateCall(18))
        complete.mockResolvedValueOnce(Outcomes.success(aTextTurn('ok')))
      })

      it('tells the model to stop searching in the request after the crossing', async () => {
        await engine.processUtterance('what day is it')

        expect(budgetSent(17)[0].split('\n')[1]).toBe(
          'That is about to run out. Stop searching, answer now from what you already have, and say what you did not search or did not finish.',
        )
      })

      it('publishes the running-low progress line once, as before', async () => {
        await engine.processUtterance('what day is it')

        expect(runningLow).toHaveBeenCalledExactlyOnceWith(
          'Tyto is taking longer than usual: 3 steps left this turn.',
        )
      })
    })

    it('counts a reply sent back for correction in the next request', async () => {
      complete.mockResolvedValueOnce(
        Outcomes.success(aToolTurn(aToolCall('grep_notes', { pattern: 'roofing' }))),
      )
      complete.mockResolvedValueOnce(Outcomes.success(aTextTurn(`The quote is in ${FOUND}`)))
      complete.mockResolvedValueOnce(Outcomes.success(aTextTurn('ok')))

      await engine.processUtterance('what did roofing cost')

      expect(firstLineOfBudgetSent(2)[0]).toContain('This turn has 18 of its 20 calls left.')
    })
  })
})
