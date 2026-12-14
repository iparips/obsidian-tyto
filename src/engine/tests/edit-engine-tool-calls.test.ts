import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { EditEngine } from '../edit-engine'
import { Outcomes } from '../../shared/models/outcome'
import { AgentsMdRepository } from '../../agents'
import { ChatProvider } from '../../model'
import { ChatMessage } from '../../model/providers/models/chat-message'
import {
  aSession,
  aSpokenToolTurn,
  aTextTurn,
  aToolCall,
  aToolTurn,
} from '../../testUtils/builders'
import { FakeEditor } from '../../testUtils/obsidian/fake-editor'
import { FakeNoteLocator } from '../../testUtils/fake-note-locator'
import { FakeVault } from '../../testUtils/obsidian/fake-vault'
import { SessionRepository } from '../session-repository'
import { anEngine } from '../../testUtils/engine/engine-builders'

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
    it('keeps the text in the history when the reply spoke beside its calls', async () => {
      complete
        .mockResolvedValueOnce(
          Outcomes.success(
            aSpokenToolTurn('Renaming the heading now.', aToolCall('read_note', {})),
          ),
        )
        .mockResolvedValueOnce(Outcomes.success(aTextTurn('done')))

      await engine.processUtterance('rename it')

      const spoken = sessions.chatHistory().find((message: ChatMessage) => message.hasToolCalls())
      expect(spoken?.content).toBe('Renaming the heading now.')
    })

    // The second anchor was computed against the note the first call changed,
    // which is what duplicated the reported user's content.
    it('applies the first edit only when a turn batches two of them', async () => {
      complete
        .mockResolvedValueOnce(
          Outcomes.success(
            aToolTurn(
              aToolCall('replace_text', { anchor_text: '# Budget', replacement: '# Costs' }),
              aToolCall('insert_at', { location: 'note_end', content: '\n- item' }),
            ),
          ),
        )
        .mockResolvedValueOnce(Outcomes.success(aTextTurn('done')))

      await engine.processUtterance('rename and add')

      expect(editor.content).toBe('# Costs\n\nbody')
    })

    it('names the step boundary when a turn batches two edits', async () => {
      complete
        .mockResolvedValueOnce(
          Outcomes.success(
            aToolTurn(
              aToolCall('replace_text', { anchor_text: '# Budget', replacement: '# Costs' }),
              aToolCall('insert_at', { location: 'note_end', content: '\n- item' }),
            ),
          ),
        )
        .mockResolvedValueOnce(Outcomes.success(aTextTurn('done')))

      await engine.processUtterance('rename and add')

      expect(toolResults()[1].content).toContain('One edit per step')
      expect(toolResults().map((result) => result.isRefusal())).toEqual([false, true])
    })

    // The failure this numbering exists for: a turn made an edit, read its own
    // applied result, and reported it as something the note already said. The
    // history is one flat list with no turn boundary in it, so the result names
    // the turn that made it and the note context names the turn the model is
    // in. A second turn's edit is labelled 2, and the edit ordinal restarts, so
    // the pair stays unique across the session.
    it('numbers a later turn edit by the turn that made it', async () => {
      complete
        .mockResolvedValueOnce(
          Outcomes.success(
            aToolTurn(
              aToolCall('replace_text', { anchor_text: '# Budget', replacement: '# Costs' }),
            ),
          ),
        )
        .mockResolvedValueOnce(Outcomes.success(aTextTurn('renamed it')))
        .mockResolvedValueOnce(
          Outcomes.success(
            aToolTurn(aToolCall('insert_at', { location: 'note_end', content: '\n- item' })),
          ),
        )
        .mockResolvedValueOnce(Outcomes.success(aTextTurn('added it')))

      await engine.processUtterance('rename it')
      await engine.processUtterance('now add a line')

      expect(toolResults().at(-1)?.content).toContain('turn 2, edit 1:')
    })

    it('applies an edit that follows a search call, since only edits count', async () => {
      complete
        .mockResolvedValueOnce(
          Outcomes.success(
            aToolTurn(
              aToolCall('glob_notes', { pattern: '*.md' }),
              aToolCall('replace_text', { anchor_text: '# Budget', replacement: '# Costs' }),
            ),
          ),
        )
        .mockResolvedValueOnce(Outcomes.success(aTextTurn('done')))

      await engine.processUtterance('find and rename')

      expect(editor.content).toBe('# Costs\n\nbody')
    })

    it('applies an edit in the next step, since the count is per step', async () => {
      complete
        .mockResolvedValueOnce(
          Outcomes.success(
            aToolTurn(
              aToolCall('replace_text', { anchor_text: '# Budget', replacement: '# Costs' }),
            ),
          ),
        )
        .mockResolvedValueOnce(
          Outcomes.success(
            aToolTurn(aToolCall('insert_at', { location: 'note_end', content: '\n- item' })),
          ),
        )
        .mockResolvedValueOnce(Outcomes.success(aTextTurn('done')))

      await engine.processUtterance('rename then add')

      expect(editor.content).toBe('# Costs\n\nbody\n- item')
    })

    // RepeatedRefusalCounter ends a turn after two identical refusals, so a
    // boundary refusal recorded against it would make a three-edit batch stick.
    it('keeps the turn going when a batch of three edits refuses twice', async () => {
      complete
        .mockResolvedValueOnce(
          Outcomes.success(
            aToolTurn(
              aToolCall('replace_text', { anchor_text: '# Budget', replacement: '# Costs' }),
              aToolCall('insert_at', { location: 'note_end', content: '\n- one' }),
              aToolCall('insert_at', { location: 'note_end', content: '\n- two' }),
            ),
          ),
        )
        .mockResolvedValueOnce(Outcomes.success(aTextTurn('done')))

      const outcome = await engine.processUtterance('three edits')

      expect(outcome.outcome).toEqual(Outcomes.success('done'))
    })

    // The bare string applied carried no tense and no target, so a batch gave
    // the model two identical results and it read one as an earlier edit.
    it('points at the steps list when the iteration cap is reached and no summary came', async () => {
      complete.mockResolvedValue(
        Outcomes.success(aToolTurn(aToolCall('insert_at', { location: 'note_end', content: 'x' }))),
      )

      const { outcome } = await engine.processUtterance('edit')

      expect(outcome.hasFailed() && outcome.message).toContain(
        'The steps list shows where they went.',
      )
    })
  })
})
