import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { Outcomes } from '../../shared/models/outcome'
import { SkillRepository } from '../../skills'
import { AgentsMdRepository } from '../../agents'
import { ChatProvider } from '../../model'
import { ChatMessage } from '../../model/providers/models/chat-message'
import { aSession, aTextTurn, aToolCall, aToolTurn } from '../../testUtils/builders'
import { FakeEditor } from '../../testUtils/obsidian/fake-editor'
import { FakeNoteLocator } from '../../testUtils/fake-note-locator'
import { FakeVault } from '../../testUtils/obsidian/fake-vault'
import { SessionRepository } from '../session-repository'
import { anEngine } from '../../testUtils/engine/engine-builders'

describe('EditEngine', () => {
  let editor: FakeEditor
  let sessions: SessionRepository
  let complete: Mock<ChatProvider['complete']>
  let chat: ChatProvider
  let noteLocator: FakeNoteLocator

  beforeEach(() => {
    vi.clearAllMocks()
    editor = new FakeEditor('# Budget\n\nbody')
    sessions = aSession()
    complete = vi.fn()
    chat = { complete }
    noteLocator = new FakeNoteLocator().withOpenNote('note.md', editor)
  })

  const noInstructions = () => new AgentsMdRepository(new FakeVault().asVault())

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

      const engineWithTodoAndShoppingSkills = () =>
        engineReading(
          new FakeVault()
            .withSkill(`${SKILLS_PATH}/todo`, todoSource)
            .withSkill(
              `${SKILLS_PATH}/shopping`,
              '---\nname: shopping\ndescription: Keeps the list.\n---\n\n1. Add it.',
            ),
        )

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
        const withSkills = engineWithTodoAndShoppingSkills()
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
  })
})
