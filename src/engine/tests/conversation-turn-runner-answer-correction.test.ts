import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { App } from 'obsidian'
import { EditEngine } from '../edit-engine'
import { Outcomes } from '../../shared/models/outcome'
import { TurnProgressPublisher } from '../turn-progress-publisher'
import { AgentsMdRepository } from '../../agents/agents-md-repository'
import { FakeVault } from '../../testUtils/fake-vault'
import { ChatProvider } from '../../model/providers/types'
import { aSession, aTextTurn, aToolCall, aToolTurn, anEngine } from '../../testUtils/builders'
import { FakeEditor } from '../../testUtils/fake-editor'
import { FakeNoteLocator } from '../../testUtils/fake-note-locator'
import { FakeTranscriptWriter } from '../../testUtils/transcript-writing/fake-transcript-writer'
import { TurnEndingKind } from '../../model/history/turn-ending-kind'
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
const SKILLS = 'Meta/Skills'
const SKILL_REFERENCE = `${SKILLS}/journal/references/format.md`

// A model told to answer through the tool complies when told and reverts a turn
// later, so the harness checks rather than asking the prompt again. Driven from
// the runner because the rule is about how a turn ends, not about one reply.
describe('ConversationTurnRunner answer correction', () => {
  let complete: Mock<ChatProvider['complete']>
  let transcript: FakeTranscriptWriter
  let engine: EditEngine
  let sessions: ReturnType<typeof aSession>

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
        () => SKILLS,
      ),
      new DateToolService(),
    )

  beforeEach(() => {
    vi.clearAllMocks()
    complete = vi.fn()
    transcript = new FakeTranscriptWriter()
    const vault = new FakeVault()
      .withNote(FOUND, 'the roofing quote came to 12k')
      .withNote(SKILL_REFERENCE, 'one line per entry')
    sessions = aSession()
    engine = anEngine(
      { complete },
      {
        sessions,
        noteLocator: new FakeNoteLocator().withOpenNote('note.md', new FakeEditor('# Budget')),
        agentsMdRepository: new AgentsMdRepository(new FakeVault().asVault()),
        harnessToolsService: aSearchingHarness(vault),
        vault,
        progress: TurnProgressPublisher.silent(),
        transcript,
      },
    )
  })

  const endings = () => transcript.endings.map((ending) => ending.kind)

  const aGrep = () => aToolCall('grep_notes', { pattern: 'roofing' })

  // The grep returns the note, so the turn has a path to cite from the step
  // after it.
  const searchesThenReplies = (...replies: string[]): void => {
    complete.mockResolvedValueOnce(Outcomes.success(aToolTurn(aGrep())))
    replies.forEach((reply) => complete.mockResolvedValueOnce(Outcomes.success(aTextTurn(reply))))
  }

  describe('when a search found notes and the reply names one uncited', () => {
    beforeEach(() => {
      searchesThenReplies(`The quote is in ${FOUND}`, `It is in [[Quotes/roofing|roofing]]`)
    })

    it('keeps the rejected reply and the correction inside the one turn', async () => {
      await engine.processUtterance('what did roofing cost')

      expect(sessions.sessionHistory().turns.map((turn) => turn.messages[0].content)).toEqual([
        'what did roofing cost',
      ])
    })

    it('sends the reply back rather than ending the turn on it', async () => {
      await engine.processUtterance('what did roofing cost')

      expect(complete).toHaveBeenCalledTimes(3)
    })

    it('tells the model which path went unlinked', async () => {
      await engine.processUtterance('what did roofing cost')

      expect(sessions.chatHistory().map((message) => message.content)).toContain(
        `this reply names ${FOUND} without linking them; cite each as [[<path>|<name>]] so the reader can open it, and send the answer through answer_from_search`,
      )
    })
  })

  describe('when a search found notes and the reply cites them correctly', () => {
    it('still sends it back, since the answer belongs in answer_from_search', async () => {
      searchesThenReplies(
        `It is in [[Quotes/roofing|roofing]]`,
        `It is in [[Quotes/roofing|roofing]]`,
      )

      await engine.processUtterance('what did roofing cost')

      expect(sessions.chatHistory().map((message) => message.content)).toContain(
        'a search found notes this turn, so the answer goes through answer_from_search with every path it drew on in sources, not as a plain reply',
      )
    })
  })

  // Correcting twice would spend the budget arguing with a model that has
  // already declined once, and the reply is worth more to the user than the
  // steps refusing it again.
  describe('when the model replies in text a second time', () => {
    it('ends the turn on the second reply rather than correcting again', async () => {
      searchesThenReplies(`The quote is in ${FOUND}`, `Still ${FOUND}`)

      await engine.processUtterance('what did roofing cost')

      expect(endings()).toEqual([TurnEndingKind.Replied])
    })
  })

  // The failure this catches happens when a search found nothing, which is where
  // the citation rules stand aside, so it is driven through a grep that matched.
  describe('when the reply is a tool call written as text', () => {
    it('sends it back rather than publishing the raw call to the user', async () => {
      complete.mockResolvedValueOnce(
        Outcomes.success(aTextTurn('grep_notes{"pattern": "walk", "applicable_skills": []}')),
      )
      complete.mockResolvedValue(Outcomes.success(aTextTurn('Nothing covers that walk')))

      await engine.processUtterance('where did I walk')

      expect(sessions.chatHistory().map((message) => message.content)).toContain(
        'that reply was grep_notes written as text, not a tool call the harness can run: emit it as a tool call, or say in words what you found',
      )
    })

    it('ends the turn on the reply that followed the correction', async () => {
      complete.mockResolvedValueOnce(
        Outcomes.success(aTextTurn('grep_notes{"pattern": "walk", "applicable_skills": []}')),
      )
      complete.mockResolvedValue(Outcomes.success(aTextTurn('Nothing covers that walk')))

      await engine.processUtterance('where did I walk')

      expect(endings()).toEqual([TurnEndingKind.Replied])
    })
  })

  // A read makes a note openable, but the turn is not answering from a search:
  // archiving a todo reads the note and ends by saying what it moved.
  describe('when the turn read a note but ran no search', () => {
    it('ends the turn on the reply', async () => {
      complete
        .mockResolvedValueOnce(Outcomes.success(aToolTurn(aToolCall('read_note', { path: FOUND }))))
        .mockResolvedValue(Outcomes.success(aTextTurn('I archived the two ticked items')))

      await engine.processUtterance('archive the done items')

      expect(complete).toHaveBeenCalledTimes(2)
    })
  })

  describe('when an earlier turn searched and this one did not', () => {
    it('corrects only the turn that searched', async () => {
      searchesThenReplies(`The quote is in ${FOUND}`, `Still ${FOUND}`)
      complete.mockResolvedValue(Outcomes.success(aTextTurn('I added the line')))

      await engine.processUtterance('what did roofing cost')
      await engine.processUtterance('add a line about it')

      // The grep, the reply corrected, the reply ending turn one, then turn two.
      expect(complete).toHaveBeenCalledTimes(4)
    })
  })

  describe('when no search found a path', () => {
    it('ends the turn on the reply, since there is nothing to cite', async () => {
      complete.mockResolvedValue(Outcomes.success(aTextTurn('Nothing in the vault covers that')))

      await engine.processUtterance('what did roofing cost')

      expect(endings()).toEqual([TurnEndingKind.Replied])
    })

    it('leaves the history free of any correction', async () => {
      complete.mockResolvedValue(Outcomes.success(aTextTurn('Nothing in the vault covers that')))

      await engine.processUtterance('what did roofing cost')

      expect(complete).toHaveBeenCalledTimes(1)
    })
  })

  // The edit is the result and the note holds it, so the reply after it is a
  // receipt rather than an answer from the search.
  describe('when a search found notes and an edit applied this turn', () => {
    beforeEach(() => {
      complete
        .mockResolvedValueOnce(Outcomes.success(aToolTurn(aGrep())))
        .mockResolvedValueOnce(
          Outcomes.success(
            aToolTurn(
              aToolCall('replace_text', { anchor_text: '# Budget', replacement: '# Costs' }),
            ),
          ),
        )
        .mockResolvedValue(Outcomes.success(aTextTurn(`Renamed it, as in ${FOUND}`)))
    })

    it('ends the turn on the reply', async () => {
      await engine.processUtterance('rename the heading after the roofing quote')

      expect(complete).toHaveBeenCalledTimes(3)
    })

    it('leaves the history free of any correction', async () => {
      await engine.processUtterance('rename the heading after the roofing quote')

      expect(
        sessions.chatHistory().filter((message) => message.content.includes('answer_from_search')),
      ).toEqual([])
    })
  })

  describe('when a skills-folder glob was the only search and nothing was written', () => {
    it('ends the turn on the reply', async () => {
      complete
        .mockResolvedValueOnce(
          Outcomes.success(
            aToolTurn(aToolCall('glob_notes', { pattern: `${SKILLS}/journal/references/*.md` })),
          ),
        )
        .mockResolvedValue(Outcomes.success(aTextTurn('The journal takes one line per entry')))

      await engine.processUtterance('how do journal entries look')

      expect(complete).toHaveBeenCalledTimes(2)
    })
  })
})
