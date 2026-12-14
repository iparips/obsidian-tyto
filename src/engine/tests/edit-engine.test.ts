import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { EditEngine } from '../edit-engine'
import { Outcomes } from '../../shared/models/outcome'
import { SkillRepository } from '../../skills'
import { TurnProgressPublisher } from '../turn-progress-publisher'
import { AgentsMdRepository } from '../../agents'
import { ChatProvider, HistoryTurn, TurnEndingKind } from '../../model'
import { ChatMessage } from '../../model/providers/models/chat-message'
import { ChatTurn } from '../../model/providers/models/chat-turn'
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
import { FakeWorkspace } from '../../testUtils/obsidian/fake-workspace'
import { SessionRepository } from '../session-repository'
import { TurnRunnerFactory } from '../turn/turn-runner-factory'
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
      const failing = new EditEngine(sessions, failingFactory, TurnProgressPublisher.silent())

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
        progress: new TurnProgressPublisher(
          () => undefined,
          () => undefined,
          () => undefined,
          () => undefined,
          () => undefined,
          () => undefined,
          () => undefined,
          (used, budget) => spends.push({ used, budget }),
        ),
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
      complete
        .mockResolvedValueOnce(
          Outcomes.success(
            aToolTurn(
              aToolCall('replace_text', { anchor_text: '# Budget', replacement: '# Costs' }),
            ),
          ),
        )
        .mockResolvedValueOnce(Outcomes.success(aTextTurn('done')))

      await watched.processUtterance('rename it')

      expect(editor.scrolledTo).toEqual({ line: 0, ch: 7 })
    })

    // Mobile, where the panel always holds the screen. The edit lands and
    // nothing moves, which is the jerk D6 removes.
    it('leaves the note unscrolled when the user is on the panel', async () => {
      complete
        .mockResolvedValueOnce(
          Outcomes.success(
            aToolTurn(
              aToolCall('replace_text', { anchor_text: '# Budget', replacement: '# Costs' }),
            ),
          ),
        )
        .mockResolvedValueOnce(Outcomes.success(aTextTurn('done')))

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
        progress: new TurnProgressPublisher(
          () => undefined,
          () => undefined,
          () => undefined,
          () => undefined,
          () => undefined,
          (text) => warnings.push(text),
        ),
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
        progress: new TurnProgressPublisher(
          () => undefined,
          () => undefined,
          () => undefined,
          () => undefined,
          () => undefined,
          (text) => warnings.push(text),
        ),
      })
      complete.mockResolvedValue(Outcomes.success(aTextTurn('done')))

      await warned.processUtterance('edit')

      expect(warnings).toEqual([])
    })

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

  // A turn bound to a file with no editor fails before the loop runs. The
  // utterance was once appended inside that loop, so a failed turn left nothing
  // in the history and a following "retry" retried the instruction before it.
  // The reported failure, at the level the user feels it. Obsidian defers a
  // background tab's view, and the session refused its second utterance saying
  // the note was not open while the user was looking at it.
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

  describe('when the vault defines skills', () => {
    const SKILLS_PATH = '0 - Meta/Skills'
    const todoSource = '---\nname: todo\ndescription: Archives ticked items.\n---\n\n1. Split it.'

    const engineReading = (skillVault: FakeVault) =>
      anEngine(chat, {
        sessions,
        noteLocator,
        agentsMdRepository: noInstructions(),
        skillRepository: new SkillRepository(skillVault.asVault(), SKILLS_PATH),
      })

    const engineWithTodoSkill = () =>
      engineReading(new FakeVault().withSkill(`${SKILLS_PATH}/todo`, todoSource))

    // The model's own judgement, held to itself: the harness never decides
    // which skill fits, only that the names the model declared are names it
    // has read.
    describe('when the model declares the skills covering an edit', () => {
      const edits = (applicable_skills?: string[]) =>
        aToolTurn(
          aToolCall('insert_at', {
            location: 'note_start',
            content: 'hi\n',
            ...(applicable_skills ? { applicable_skills } : {}),
          }),
        )

      const resultOf = (callIndex: number) =>
        complete.mock.calls[callIndex][0].filter((m: ChatMessage) => m.isToolResult()).at(-1)

      it('refuses the edit when it declares a skill nothing has read', async () => {
        complete
          .mockResolvedValueOnce(Outcomes.success(edits(['todo'])))
          .mockResolvedValue(Outcomes.success(aTextTurn('done')))

        await engineWithTodoSkill().processUtterance('add a line')

        expect(editor.content).toBe('# Budget\n\nbody')
      })

      // The refusal names what to load: one that only reports the block is one
      // the model answers by retrying the same call.
      it('names the skill to load when it declares one nothing has read', async () => {
        complete
          .mockResolvedValueOnce(Outcomes.success(edits(['todo'])))
          .mockResolvedValue(Outcomes.success(aTextTurn('done')))

        await engineWithTodoSkill().processUtterance('add a line')

        expect(resultOf(1)).toMatchObject({
          content:
            'call load_skill for todo now, then call this again declaring it. Do not retry this call first',
        })
      })

      it('applies the edit when it declares a skill loaded this turn', async () => {
        complete
          .mockResolvedValueOnce(
            Outcomes.success(aToolTurn(aToolCall('load_skill', { name: 'todo' }))),
          )
          .mockResolvedValueOnce(Outcomes.success(edits(['todo'])))
          .mockResolvedValue(Outcomes.success(aTextTurn('done')))

        await engineWithTodoSkill().processUtterance('add a line')

        expect(editor.content).toBe('hi\n# Budget\n\nbody')
      })

      // The reported session: a second utterance was refused for not checking a
      // skill whose body was still in the chat history, and the turn died
      // retrying the edit.
      it('applies the edit on its first call when the skill was read in an earlier turn', async () => {
        const withSkills = engineWithTodoSkill()
        complete
          .mockResolvedValueOnce(
            Outcomes.success(aToolTurn(aToolCall('load_skill', { name: 'todo' }))),
          )
          .mockResolvedValue(Outcomes.success(aTextTurn('done')))
        await withSkills.processUtterance('archive my todo')
        complete.mockReset()
        complete
          .mockResolvedValueOnce(Outcomes.success(edits(['todo'])))
          .mockResolvedValue(Outcomes.success(aTextTurn('done')))

        await withSkills.processUtterance('add a line under it')

        expect(editor.content).toBe('hi\n# Budget\n\nbody')
      })

      // Reading one skill does not license writing under another: the gate asks
      // which skill, not merely whether any was read.
      it('refuses a skill unread even when a different one was read earlier', async () => {
        const skillVault = new FakeVault()
          .withSkill(`${SKILLS_PATH}/todo`, todoSource)
          .withSkill(
            `${SKILLS_PATH}/shopping`,
            '---\nname: shopping\ndescription: Keeps the list.\n---\n\n1. Add it.',
          )
        const withSkills = engineReading(skillVault)
        complete
          .mockResolvedValueOnce(
            Outcomes.success(aToolTurn(aToolCall('load_skill', { name: 'todo' }))),
          )
          .mockResolvedValue(Outcomes.success(aTextTurn('done')))
        await withSkills.processUtterance('archive my todo')
        complete.mockReset()
        complete
          .mockResolvedValueOnce(Outcomes.success(edits(['shopping'])))
          .mockResolvedValue(Outcomes.success(aTextTurn('done')))

        await withSkills.processUtterance('add milk')

        expect(resultOf(1)).toMatchObject({
          content:
            'call load_skill for shopping now, then call this again declaring it. Do not retry this call first',
        })
      })

      it('applies the edit when it declares that no skill covers the utterance', async () => {
        complete
          .mockResolvedValueOnce(Outcomes.success(edits([])))
          .mockResolvedValue(Outcomes.success(aTextTurn('done')))

        await engineWithTodoSkill().processUtterance('add a line')

        expect(editor.content).toBe('hi\n# Budget\n\nbody')
      })

      // A name the model invented is answered with the real ones, so it does not
      // search for the list it was already sent.
      it('lists the vault skills when it declares a name none carries', async () => {
        complete
          .mockResolvedValueOnce(Outcomes.success(edits(['gardening'])))
          .mockResolvedValue(Outcomes.success(aTextTurn('done')))

        await engineWithTodoSkill().processUtterance('add a line')

        expect(resultOf(1)).toMatchObject({
          content: 'no skill in this vault is named gardening; this vault defines todo',
        })
      })

      // An omitted argument and a declared [] both read as an empty array, and
      // they are different claims: one says no skill covers this, the other says
      // nothing at all.
      it('refuses the edit when it sends no applicable_skills at all', async () => {
        complete
          .mockResolvedValueOnce(Outcomes.success(edits()))
          .mockResolvedValue(Outcomes.success(aTextTurn('done')))

        await engineWithTodoSkill().processUtterance('add a line')

        expect(resultOf(1)).toMatchObject({
          content:
            'this vault defines skills, so every call that reaches it must send applicable_skills: the names covering this utterance, or [] when none does',
        })
        expect(resultOf(1)?.isRefusal()).toBe(true)
      })
    })

    // A turn globbed a week folder before loading the skill that held the
    // vault's filename format, and was only refused four steps later at the
    // edit. The gate holds at the search too, since a skill knows where its
    // notes live.
    describe('when the model declares the skills covering a search', () => {
      const globs = (applicable_skills?: string[]) =>
        aToolTurn(
          aToolCall('glob_notes', {
            pattern: '**/*.md',
            ...(applicable_skills ? { applicable_skills } : {}),
          }),
        )

      const resultOf = (callIndex: number) =>
        complete.mock.calls[callIndex][0].filter((m: ChatMessage) => m.isToolResult()).at(-1)

      it('refuses the search when it declares a skill nothing has read', async () => {
        complete
          .mockResolvedValueOnce(Outcomes.success(globs(['todo'])))
          .mockResolvedValue(Outcomes.success(aTextTurn('done')))

        await engineWithTodoSkill().processUtterance('find my note')

        expect(resultOf(1)).toMatchObject({
          content:
            'call load_skill for todo now, then call this again declaring it. Do not retry this call first',
        })
      })

      // This vault has search off, so the call reaching that refusal is what
      // shows it passed the skill gate rather than stopping at it.
      it('lets the search past the gate once the declared skill is read', async () => {
        complete
          .mockResolvedValueOnce(
            Outcomes.success(aToolTurn(aToolCall('load_skill', { name: 'todo' }))),
          )
          .mockResolvedValueOnce(Outcomes.success(globs(['todo'])))
          .mockResolvedValue(Outcomes.success(aTextTurn('done')))

        await engineWithTodoSkill().processUtterance('find my note')

        expect(resultOf(2)).toMatchObject({
          content: 'searching the vault is turned off in settings',
        })
      })

      // Resolving reaches no vault, and the phrase it reads is what tells the
      // model which skill the turn needs: gating it would ask the question blind.
      it('resolves a date without declaring any skill', async () => {
        complete
          .mockResolvedValueOnce(
            Outcomes.success(aToolTurn(aToolCall('resolve_date', { phrase: 'last Friday' }))),
          )
          .mockResolvedValue(Outcomes.success(aTextTurn('done')))

        await engineWithTodoSkill().processUtterance('find last Fridays note')

        expect(resultOf(1)).not.toMatchObject({
          content: expect.stringContaining('applicable_skills'),
        })
      })
    })

    it('returns the skill body as a tool result when load_skill names a skill', async () => {
      const withSkills = engineWithTodoSkill()
      complete
        .mockResolvedValueOnce(
          Outcomes.success(aToolTurn(aToolCall('load_skill', { name: 'todo' }))),
        )
        .mockResolvedValueOnce(Outcomes.success(aTextTurn('done')))

      await withSkills.processUtterance('archive my todo')

      expect(toolResults()[0].content).toContain('1. Split it.')
    })

    it('says so when load_skill names a skill the vault does not define', async () => {
      const withSkills = engineWithTodoSkill()
      complete
        .mockResolvedValueOnce(
          Outcomes.success(aToolTurn(aToolCall('load_skill', { name: 'nope' }))),
        )
        .mockResolvedValueOnce(Outcomes.success(aTextTurn('done')))

      await withSkills.processUtterance('archive')

      expect(toolResults()[0]).toMatchObject({ content: 'no skill named nope in this vault' })
    })

    it('publishes a panel entry naming the skill when one is loaded', async () => {
      const loaded: string[] = []
      const withSkills = anEngine(chat, {
        sessions,
        noteLocator,
        agentsMdRepository: noInstructions(),
        skillRepository: new SkillRepository(
          new FakeVault().withSkill(`${SKILLS_PATH}/todo`, todoSource).asVault(),
          SKILLS_PATH,
        ),
        progress: new TurnProgressPublisher(
          () => undefined,
          () => undefined,
          () => undefined,
          (name) => loaded.push(name),
          () => undefined,
        ),
      })
      complete
        .mockResolvedValueOnce(
          Outcomes.success(aToolTurn(aToolCall('load_skill', { name: 'todo' }))),
        )
        .mockResolvedValueOnce(Outcomes.success(aTextTurn('done')))

      await withSkills.processUtterance('archive my todo')

      expect(loaded).toEqual(['todo'])
    })

    it('publishes nothing when load_skill names a skill the vault lacks', async () => {
      const loaded: string[] = []
      const withSkills = anEngine(chat, {
        sessions,
        noteLocator,
        agentsMdRepository: noInstructions(),
        skillRepository: new SkillRepository(
          new FakeVault().withSkill(`${SKILLS_PATH}/todo`, todoSource).asVault(),
          SKILLS_PATH,
        ),
        progress: new TurnProgressPublisher(
          () => undefined,
          () => undefined,
          () => undefined,
          (name) => loaded.push(name),
          () => undefined,
        ),
      })
      complete
        .mockResolvedValueOnce(
          Outcomes.success(aToolTurn(aToolCall('load_skill', { name: 'nope' }))),
        )
        .mockResolvedValueOnce(Outcomes.success(aTextTurn('done')))

      await withSkills.processUtterance('archive')

      expect(loaded).toEqual([])
    })

    it('publishes nothing when the skill file cannot be read', async () => {
      const loaded: string[] = []
      const withSkills = anEngine(chat, {
        sessions,
        noteLocator,
        agentsMdRepository: noInstructions(),
        skillRepository: new SkillRepository(
          new FakeVault().withSkillDeletedAfterListing(`${SKILLS_PATH}/todo`, todoSource).asVault(),
          SKILLS_PATH,
        ),
        progress: new TurnProgressPublisher(
          () => undefined,
          () => undefined,
          () => undefined,
          (name) => loaded.push(name),
          () => undefined,
        ),
      })
      complete
        .mockResolvedValueOnce(
          Outcomes.success(aToolTurn(aToolCall('load_skill', { name: 'todo' }))),
        )
        .mockResolvedValueOnce(Outcomes.success(aTextTurn('done')))

      await withSkills.processUtterance('archive my todo')

      expect(loaded).toEqual([])
    })

    it('says so when the skill file cannot be read', async () => {
      const withSkills = engineReading(
        new FakeVault().withSkillDeletedAfterListing(`${SKILLS_PATH}/todo`, todoSource),
      )
      complete
        .mockResolvedValueOnce(
          Outcomes.success(aToolTurn(aToolCall('load_skill', { name: 'todo' }))),
        )
        .mockResolvedValueOnce(Outcomes.success(aTextTurn('done')))

      await withSkills.processUtterance('archive my todo')

      expect(toolResults()[0]).toMatchObject({ content: 'skill todo could not be read' })
    })
  })

  describe('when utterances overlap', () => {
    it('queues a second utterance when a turn is in flight', async () => {
      const order: string[] = []
      complete.mockImplementation(async (messages: ChatMessage[]) => {
        const lastUser = [...messages].reverse().find((message) => message.isUser())
        order.push(lastUser ? lastUser.content : '')
        return Outcomes.success(aTextTurn('ok'))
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
