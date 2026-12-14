import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { EditEngine } from '../edit-engine'
import { Outcomes } from '../../shared/models/outcome'
import { AgentsMdRepository } from '../../agents'
import { ChatProvider } from '../../model'
import { ChatMessage } from '../../model/providers/models/chat-message'
import { aSession, aTextTurn, aToolCall, aToolTurn } from '../../testUtils/builders'
import { FakeEditor } from '../../testUtils/obsidian/fake-editor'
import { FakeNoteLocator } from '../../testUtils/fake-note-locator'
import { FakeVault } from '../../testUtils/obsidian/fake-vault'
import { FakeWorkspace } from '../../testUtils/obsidian/fake-workspace'
import { SessionRepository } from '../session-repository'
import { anEngine } from '../../testUtils/engine/engine-builders'
import { aProgressPublisher } from '../../testUtils/engine/progress-publisher-builder'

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

  const toolResults = () =>
    sessions.chatHistory().filter((message: ChatMessage) => message.isToolResult())

  describe('when the model responds with tool calls', () => {
    describe('when an edit applies', () => {
      const renames = () =>
        aToolTurn(aToolCall('replace_text', { anchor_text: '# Budget', replacement: '# Costs' }))

      const resultOfRename = async () => {
        complete
          .mockResolvedValueOnce(Outcomes.success(renames()))
          .mockResolvedValueOnce(Outcomes.success(aTextTurn('done')))
        await engine.processUtterance('rename it')
        return toolResults()[0].content
      }

      it('names the operation that applied', async () => {
        expect(await resultOfRename()).toContain('replace_text')
      })

      it('names the note the edit reached', async () => {
        expect(await resultOfRename()).toContain('note.md')
      })

      it('names the line the edit ended on, so a batch is told apart', async () => {
        expect(await resultOfRename()).toContain('line 1')
      })

      // The model sent the text one message earlier, and a dictated paragraph
      // makes echoing it back unbounded.
      it('does not echo the content it wrote', async () => {
        expect(await resultOfRename()).not.toContain('# Costs')
      })
    })

    it('sends the failure reason as tool result when apply returns noMatch', async () => {
      complete
        .mockResolvedValueOnce(
          Outcomes.success(
            aToolTurn(aToolCall('replace_text', { anchor_text: 'missing', replacement: 'x' })),
          ),
        )
        .mockResolvedValueOnce(Outcomes.success(aTextTurn('done')))

      await engine.processUtterance('edit')

      expect(toolResults()[0]).toMatchObject({
        content: 'anchor "missing" not found in note.md, the note this edit reached',
      })
      expect(toolResults()[0].isRefusal()).toBe(true)
    })

    // The anchor that failed in practice ran to three lines. Quoting all of it
    // wraps the message and repeats what the model sent a message earlier.
    it('quotes the first line only when the anchor runs to several', async () => {
      complete
        .mockResolvedValueOnce(
          Outcomes.success(
            aToolTurn(
              aToolCall('insert_text', {
                anchor_text: '## Top Ups\n- [ ] eggs',
                position: 'after',
                content: '\n- [ ] bananas',
              }),
            ),
          ),
        )
        .mockResolvedValueOnce(Outcomes.success(aTextTurn('done')))

      await engine.processUtterance('edit')

      expect(toolResults()[0]).toMatchObject({
        content: 'anchor "## Top Ups..." not found in note.md, the note this edit reached',
      })
    })

    // The target moves with the last command run, so an anchor read from one
    // note is applied to another. Without the path the model reads the refusal
    // as a bad anchor and lengthens it, which fails the same way.
    it('names the note the edit reached when apply returns multipleMatches', async () => {
      complete
        .mockResolvedValueOnce(
          Outcomes.success(
            aToolTurn(aToolCall('replace_text', { anchor_text: 'd', replacement: 'x' })),
          ),
        )
        .mockResolvedValueOnce(Outcomes.success(aTextTurn('done')))

      await engine.processUtterance('edit')

      expect(toolResults()[0]).toMatchObject({
        content: 'anchor "d" matches multiple places in note.md; use a longer anchor',
      })
    })

    it('sends the missing-argument refusal as tool result when args fail the schema', async () => {
      complete
        .mockResolvedValueOnce(
          Outcomes.success(aToolTurn(aToolCall('replace_text', { anchor_text: 42 }))),
        )
        .mockResolvedValueOnce(Outcomes.success(aTextTurn('done')))

      await engine.processUtterance('edit')

      expect(toolResults()[0]).toMatchObject({
        content:
          'replace_text was not run: anchor_text must be a string, not a number; replacement is missing. Send it again with every required argument.',
      })
    })

    it('continues the loop when tool results are followed by more tool calls', async () => {
      complete
        .mockResolvedValueOnce(
          Outcomes.success(
            aToolTurn(aToolCall('insert_at', { location: 'note_end', content: 'a' })),
          ),
        )
        .mockResolvedValueOnce(
          Outcomes.success(
            aToolTurn(aToolCall('insert_at', { location: 'note_end', content: 'b' })),
          ),
        )
        .mockResolvedValueOnce(Outcomes.success(aTextTurn('done')))

      await engine.processUtterance('edit')

      expect(complete).toHaveBeenCalledTimes(3)
    })

    // Only the note in front is scrolled, so the workspace has to say the user
    // is on it; the default engine leaves them on the panel.
    const renamesTheHeading = () =>
      complete
        .mockResolvedValueOnce(
          Outcomes.success(
            aToolTurn(
              aToolCall('replace_text', { anchor_text: '# Budget', replacement: '# Costs' }),
            ),
          ),
        )
        .mockResolvedValueOnce(Outcomes.success(aTextTurn('done')))

    it('focuses the last edit when the turn concludes', async () => {
      const watched = anEngine(chat, {
        sessions,
        noteLocator,
        vault,
        agentsMdRepository: noInstructions(),
        workspace: new FakeWorkspace()
          .withEditor('note.md', editor.asEditor())
          .isLookingAt('note.md'),
      })
      renamesTheHeading()

      await watched.processUtterance('rename it')

      expect(editor.scrolledTo).toEqual({ line: 0, ch: 7 })
    })

    // Mobile, where the panel always holds the screen. The edit lands and
    // nothing moves, which is the jerk D6 removes.
    it('leaves the note unscrolled when the user is on the panel', async () => {
      renamesTheHeading()

      await engine.processUtterance('rename it')

      expect(editor.content).toBe('# Costs\n\nbody')
      expect(editor.scrolledTo).toBeNull()
    })

    it('leaves the note unscrolled when the turn fails at the iteration cap', async () => {
      complete.mockResolvedValue(
        Outcomes.success(aToolTurn(aToolCall('insert_at', { location: 'note_end', content: 'x' }))),
      )

      await engine.processUtterance('edit')

      expect(editor.scrolledTo).toBeNull()
    })

    it('fails with a chat-step outcome when the iteration cap is reached', async () => {
      complete.mockResolvedValue(
        Outcomes.success(aToolTurn(aToolCall('insert_at', { location: 'note_end', content: 'x' }))),
      )

      const { outcome } = await engine.processUtterance('edit')

      expect(outcome.hasFailed() && outcome.step).toBe('chat')
    })

    it('names the cap it hit when the iteration cap is reached', async () => {
      complete.mockResolvedValue(
        Outcomes.success(aToolTurn(aToolCall('insert_at', { location: 'note_end', content: 'x' }))),
      )

      const { outcome } = await engine.processUtterance('edit')

      expect(outcome.hasFailed() && outcome.message).toContain('ran out of steps for this turn')
    })

    it('warns through the panel before the iteration cap is reached', async () => {
      const warnings: string[] = []
      const warned = anEngine(chat, {
        sessions,
        noteLocator,
        agentsMdRepository: noInstructions(),
        progress: aProgressPublisher({ publishRunningLow: (text) => warnings.push(text) }),
      })
      complete.mockResolvedValue(
        Outcomes.success(aToolTurn(aToolCall('insert_at', { location: 'note_end', content: 'x' }))),
      )

      await warned.processUtterance('edit')

      expect(warnings).toEqual(['Tyto is taking longer than usual: 3 steps left this turn.'])
    })

    it('warns nothing when the turn finishes with room to spare', async () => {
      const warnings: string[] = []
      const warned = anEngine(chat, {
        sessions,
        noteLocator,
        agentsMdRepository: noInstructions(),
        progress: aProgressPublisher({ publishRunningLow: (text) => warnings.push(text) }),
      })
      complete.mockResolvedValue(Outcomes.success(aTextTurn('done')))

      await warned.processUtterance('edit')

      expect(warnings).toEqual([])
    })
  })
})
