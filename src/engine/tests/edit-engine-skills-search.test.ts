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
import { aProgressPublisher } from '../../testUtils/engine/progress-publisher-builder'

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

  const toolResults = () =>
    sessions.chatHistory().filter((message: ChatMessage) => message.isToolResult())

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
        progress: aProgressPublisher({ publishSkillLoaded: (name) => loaded.push(name) }),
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
        progress: aProgressPublisher({ publishSkillLoaded: (name) => loaded.push(name) }),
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
        progress: aProgressPublisher({ publishSkillLoaded: (name) => loaded.push(name) }),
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
})
