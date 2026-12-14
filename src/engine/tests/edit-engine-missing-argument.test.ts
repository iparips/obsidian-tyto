import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { Outcomes } from '../../shared/models/outcome'
import { TurnProgressPublisher } from '../turn-progress-publisher'
import { AgentsMdRepository } from '../../agents'
import { FakeVault } from '../../testUtils/obsidian/fake-vault'
import { ChatProvider, TurnEndingKind } from '../../model'
import { ToolCall } from '../../model/providers/models/tool-call'
import { aSession, aTextTurn, aToolCall, aToolTurn } from '../../testUtils/builders'
import { FakeEditor } from '../../testUtils/obsidian/fake-editor'
import { FakeNoteLocator } from '../../testUtils/fake-note-locator'
import { FakeTranscriptWriter } from '../../testUtils/transcript-writing/fake-transcript-writer'
import { HarnessToolsService } from '../tools/harness-tools-service'
import { SkillRepository } from '../../skills'
import { SessionRepository } from '../session-repository'
import { ProgressLine } from '../progress-line'
import { anEngine } from '../../testUtils/engine/engine-builders'
import { aSearchingHarness, noHarness } from '../../testUtils/engine/harness-builder'

const MISSING_PATTERN_REASON =
  'grep_notes was not run: pattern is missing. Send it again with every required argument.'

describe('EditEngine with a call missing a required argument', () => {
  let complete: Mock<ChatProvider['complete']>
  let sessions: SessionRepository
  let transcript: FakeTranscriptWriter
  let steps: ProgressLine[]
  let vault: FakeVault

  beforeEach(() => {
    vi.clearAllMocks()
    complete = vi.fn()
    sessions = aSession()
    transcript = new FakeTranscriptWriter()
    steps = []
    vault = new FakeVault().withNote('People/jon.md', 'Jon called about the roof.')
  })

  const anEngineWith = (
    harnessToolsService: HarnessToolsService,
    skillRepository?: SkillRepository,
  ) =>
    anEngine(
      { complete },
      {
        sessions,
        noteLocator: new FakeNoteLocator().withOpenNote('note.md', new FakeEditor('# Budget')),
        agentsMdRepository: new AgentsMdRepository(new FakeVault().asVault()),
        harnessToolsService,
        skillRepository,
        vault,
        transcript,
        progress: new TurnProgressPublisher(
          () => undefined,
          () => undefined,
          () => undefined,
          () => undefined,
          () => undefined,
          () => undefined,
          (step) => steps.push(step),
        ),
      },
    )

  const runOnce = async (call: ToolCall, harness = aSearchingHarness(vault)) => {
    complete
      .mockResolvedValueOnce(Outcomes.success(aToolTurn(call)))
      .mockResolvedValue(Outcomes.success(aTextTurn('done')))
    await anEngineWith(harness).processUtterance('who called about the roof')
  }

  const resultOf = (call: ToolCall) =>
    sessions.chatHistory().find((message) => message.toolCallId === call.id)?.content

  const anIncompleteGrep = () => aToolCall('grep_notes', { paths: ['People/jon.md'] })

  describe('when search is on and the vault defines no skills', () => {
    describe('and grep_notes is sent with paths and no pattern', () => {
      it('returns the reason naming grep_notes and pattern as the tool result', async () => {
        const call = anIncompleteGrep()

        await runOnce(call)

        expect(resultOf(call)).toBe(MISSING_PATTERN_REASON)
      })

      it('publishes a Refused grep_notes step and no Grepped step, so no note was read', async () => {
        await runOnce(anIncompleteGrep())

        expect(steps.map((step) => step.label)).toEqual(['Refused grep_notes'])
      })
    })

    it('greps the whole vault and refuses nothing when grep_notes has a pattern and no paths', async () => {
      await runOnce(aToolCall('grep_notes', { pattern: 'roof' }))

      expect(steps.map((step) => step.label)).toEqual(['Grepped'])
    })

    it('returns the reason naming grep_notes and pattern for a grep_notes with no arguments, as an unparseable call reads', async () => {
      const call = aToolCall('grep_notes', {})

      await runOnce(call)

      expect(resultOf(call)).toBe(MISSING_PATTERN_REASON)
    })

    describe('and the same incomplete grep is sent on two steps in a row', () => {
      // Two sends only: run rather than refused, the first would leave the
      // second as the only refusal, and the turn would end on the reply.
      it('ends the turn stuck', async () => {
        complete
          .mockResolvedValueOnce(Outcomes.success(aToolTurn(anIncompleteGrep())))
          .mockResolvedValueOnce(Outcomes.success(aToolTurn(anIncompleteGrep())))
          .mockResolvedValue(Outcomes.success(aTextTurn('done')))

        await anEngineWith(aSearchingHarness(vault)).processUtterance('who called')

        expect(transcript.endings.map((ending) => ending.kind)).toEqual([TurnEndingKind.Stuck])
      })

      // A refused lookup is never recorded as answered, so the repeat is not
      // taken for one the model already has the result of.
      it('returns the checker reason again rather than the repeated lookup refusal', async () => {
        const repeat = anIncompleteGrep()
        complete
          .mockResolvedValueOnce(Outcomes.success(aToolTurn(anIncompleteGrep())))
          .mockResolvedValueOnce(Outcomes.success(aToolTurn(repeat)))
          .mockResolvedValue(Outcomes.success(aTextTurn('done')))

        await anEngineWith(aSearchingHarness(vault)).processUtterance('who called')

        expect(resultOf(repeat)).toBe(MISSING_PATTERN_REASON)
      })
    })

    it('keeps the malformed sources refusal for an answer_from_search with sources sent as one string', async () => {
      const call = aToolCall('answer_from_search', { answer: 'Jon', sources: 'People/jon.md' })

      await runOnce(call)

      expect(resultOf(call)).toBe(
        'sources must be a list of note paths, each its own string: ["a/one.md", "b/two.md"]. ' +
          'Answer again with it in that shape.',
      )
    })
  })

  describe('when search is off', () => {
    it('keeps the turned-off refusal for a grep_notes with no pattern, since it is not offered', async () => {
      const call = anIncompleteGrep()

      await runOnce(call, noHarness())

      expect(resultOf(call)).toBe('searching the vault is turned off in settings')
    })
  })

  describe('when the vault defines one skill', () => {
    const SKILLS_PATH = '0 - Meta/Skills'
    const todoSource = '---\nname: todo\ndescription: Archives ticked items.\n---\n\n1. Split it.'

    it('keeps the skill gate refusal for a grep_notes with a pattern and no applicable_skills', async () => {
      const skills = new SkillRepository(
        new FakeVault().withSkill(`${SKILLS_PATH}/todo`, todoSource).asVault(),
        SKILLS_PATH,
      )
      const call = aToolCall('grep_notes', { pattern: 'roof' })
      complete
        .mockResolvedValueOnce(Outcomes.success(aToolTurn(call)))
        .mockResolvedValue(Outcomes.success(aTextTurn('done')))

      await anEngineWith(aSearchingHarness(vault), skills).processUtterance('who called')

      expect(resultOf(call)).toContain('or [] when none does')
    })
  })
})
