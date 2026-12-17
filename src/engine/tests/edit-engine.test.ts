import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { EditEngine } from '../edit-engine'
import { Outcomes } from '../../shared/models/outcome'
import { AgentsMdRepository } from '../../agents'
import { ChatProvider, HistoryTurn, TurnEndingKind } from '../../model'
import { ChatMessage } from '../../model/providers/models/chat-message'
import { ChatTurn } from '../../model/providers/models/chat-turn'
import { aSession, aTextTurn, aToolCall, aToolTurn } from '../../testUtils/builders'
import { FakeEditor } from '../../testUtils/obsidian/fake-editor'
import { FakeNoteLocator } from '../../testUtils/fake-note-locator'
import { FakeVault } from '../../testUtils/obsidian/fake-vault'
import { SessionRepository } from '../session-repository'
import { TurnRunnerFactory } from '../turn/turn-runner-factory'
import { anEngine } from '../../testUtils/engine/engine-builders'
import { aProgressPublisher } from '../../testUtils/engine/progress-publisher-builder'
import { SilentTurnProgressPublisher } from '../silent-turn-progress-publisher'

describe('EditEngine', () => {
  let editor: FakeEditor
  let sessions: SessionRepository
  let complete: Mock<ChatProvider['complete']>
  let engine: EditEngine
  let chat: ChatProvider
  let noteLocator: FakeNoteLocator
  let vault: FakeVault

  beforeEach(() => {
    vi.clearAllMocks()
    editor = new FakeEditor('# Budget\n\nbody')
    sessions = aSession()
    complete = vi.fn()
    chat = { complete }
    noteLocator = new FakeNoteLocator().withOpenNote('note.md', editor)
    vault = new FakeVault()
    engine = anEngine(chat, {
      sessions,
      noteLocator,
      vault,
      agentsMdRepository: noInstructions(),
    })
  })

  const noInstructions = () => new AgentsMdRepository(new FakeVault().asVault())

  describe('when an utterance arrives', () => {
    it('opens a turn holding it', async () => {
      complete.mockResolvedValue(Outcomes.success(aTextTurn('Done')))

      await engine.processUtterance('add a line')

      expect(sessions.sessionHistory().turns[0].messages[0]).toEqual(ChatMessage.user('add a line'))
    })

    it('ends that turn failed when the runner fails to build', async () => {
      const failingFactory = {
        build: vi.fn().mockResolvedValue(Outcomes.failure('apply', 'no editor')),
      } as unknown as TurnRunnerFactory
      const failing = new EditEngine(sessions, failingFactory, new SilentTurnProgressPublisher())

      await failing.processUtterance('add a line')

      expect(sessions.sessionHistory().turns).toEqual([
        HistoryTurn.of([ChatMessage.user('add a line')], TurnEndingKind.Failed),
      ])
    })
  })

  describe('when the model responds with text', () => {
    it('returns the text as summary when the model responds without tool calls', async () => {
      complete.mockResolvedValue(Outcomes.success(aTextTurn('Nothing to do')))

      const outcome = await engine.processUtterance('hello')

      expect(outcome.outcome).toEqual(Outcomes.success('Nothing to do'))
    })
  })

  // The panel's summary is built from this, so what the engine publishes is what
  // a reader compares against the budget (D6, D7).
  describe('when the turn is charged', () => {
    const spendsOf = async (turn: ChatTurn) => {
      const spends: { used: number; budget: number }[] = []
      const engineWatching = anEngine(chat, {
        sessions,
        noteLocator,
        vault,
        agentsMdRepository: noInstructions(),
        progress: aProgressPublisher({
          publishSpend: (used, budget) => spends.push({ used, budget }),
        }),
      })
      complete
        .mockResolvedValueOnce(Outcomes.success(turn))
        .mockResolvedValueOnce(Outcomes.success(aTextTurn('done')))
      await engineWatching.processUtterance('go')
      return spends
    }

    it('publishes one charged step for a reply that sent one call', async () => {
      expect(await spendsOf(aToolTurn(aToolCall('read_note', {})))).toEqual([
        { used: 1, budget: 20 },
      ])
    })

    // The arithmetic the archived batch spec settled: four calls are one
    // round-trip and three halves, so the panel says three rather than four.
    it('publishes three for a batch of four, rather than one per call', async () => {
      const spends = await spendsOf(
        aToolTurn(
          aToolCall('read_note', {}),
          aToolCall('read_note', {}),
          aToolCall('read_note', {}),
          aToolCall('replace_text', { anchor_text: '# Budget', replacement: '# Costs' }),
        ),
      )

      expect(spends).toEqual([{ used: 3, budget: 20 }])
    })
  })

  describe('when the bound note has no editor', () => {
    const withNoEditor = (vault: FakeVault) =>
      anEngine(chat, {
        sessions,
        noteLocator: new FakeNoteLocator(),
        vault,
        agentsMdRepository: noInstructions(),
      })

    const aNote = () => new FakeVault().withNote('note.md', '# Budget\n\nbody')

    it('opens the turn rather than refusing it', async () => {
      complete.mockResolvedValue(Outcomes.success(aTextTurn('done')))

      const outcome = await withNoEditor(aNote()).processUtterance('add ilya under the heading')

      expect(outcome.outcome).toEqual(Outcomes.success('done'))
    })

    // Undo is what the vault path costs, and the panel already says so.
    it('writes the edit through the vault', async () => {
      const vault = aNote()
      const stranded = withNoEditor(vault)
      complete
        .mockResolvedValueOnce(
          Outcomes.success(
            aToolTurn(
              aToolCall('replace_text', { anchor_text: '# Budget', replacement: '# Costs' }),
            ),
          ),
        )
        .mockResolvedValueOnce(Outcomes.success(aTextTurn('done')))

      await stranded.processUtterance('rename it')

      expect(vault.contentOf('note.md')).toBe('# Costs\n\nbody')
    })
  })

  // Kept: vault-writing a canvas would rewrite its JSON as markdown, which is
  // worse than refusing the turn (D7).
  describe('when the bound path is not a markdown note', () => {
    const boundToACanvas = () =>
      anEngine(chat, {
        sessions: aSession('board.canvas'),
        noteLocator: new FakeNoteLocator(),
        agentsMdRepository: noInstructions(),
      })

    it('records the utterance when the turn fails to open, so a retry has it', async () => {
      const session = aSession('board.canvas')
      const stranded = anEngine(chat, {
        sessions: session,
        noteLocator: new FakeNoteLocator(),
        agentsMdRepository: noInstructions(),
      })

      await stranded.processUtterance('add ilya under the heading')

      expect(session.chatHistory().at(-1)).toMatchObject({
        content: 'add ilya under the heading',
      })
    })

    it('still reports the failure when the turn cannot open', async () => {
      const { outcome } = await boundToACanvas().processUtterance('add ilya under the heading')

      expect(outcome.hasFailed()).toBe(true)
    })
  })

  // The release 3 guarantee: a vault defining none is offered schemas carrying
  // no applicable_skills, so its calls must never be refused for omitting one.
  describe('when the vault defines no skills', () => {
    it('applies an edit declaring no applicable skills', async () => {
      complete
        .mockResolvedValueOnce(
          Outcomes.success(
            aToolTurn(aToolCall('insert_at', { location: 'note_start', content: 'hi\n' })),
          ),
        )
        .mockResolvedValue(Outcomes.success(aTextTurn('done')))

      await engine.processUtterance('add a line')

      expect(editor.content).toBe('hi\n# Budget\n\nbody')
    })
  })

  describe('when utterances overlap', () => {
    it('queues a second utterance when a turn is in flight', async () => {
      const order: string[] = []
      complete.mockImplementation((messages: ChatMessage[]) => {
        const lastUser = [...messages].reverse().find((message) => message.isUser())
        order.push(lastUser ? lastUser.content : '')
        return Promise.resolve(Outcomes.success(aTextTurn('ok')))
      })

      await Promise.all([engine.processUtterance('first'), engine.processUtterance('second')])

      expect(order).toEqual(['first', 'second'])
    })

    it('sends the note after the conversation history when a turn starts', async () => {
      complete.mockResolvedValue(Outcomes.success(aTextTurn('ok')))
      await engine.processUtterance('first')

      await engine.processUtterance('second')

      const sent = complete.mock.calls[1][0]
      expect(sent[sent.length - 1].content).toContain('Note content:')
    })

    // Two messages rather than one, so the note stays the last thing read and
    // the date it must not take from a note name sits just before it, with only
    // the budget between them.
    it('sends the date just before the budget and the note when a turn starts', async () => {
      complete.mockResolvedValue(Outcomes.success(aTextTurn('ok')))

      await engine.processUtterance('first')

      const sent = complete.mock.calls[0][0]
      expect(sent[sent.length - 3].content).toContain('Today is')
    })

    it('re-reads note content when a new turn starts', async () => {
      complete.mockResolvedValue(Outcomes.success(aTextTurn('ok')))
      await engine.processUtterance('first')
      // An external change reaches the file and the view reloads from it, so
      // the two move together rather than the editor drifting alone.
      editor.content = 'changed externally'
      vault.withNote('note.md', 'changed externally')

      await engine.processUtterance('second')

      const sent = complete.mock.calls[1][0]
      expect(sent[sent.length - 1].content).toContain('changed externally')
    })
  })
})
