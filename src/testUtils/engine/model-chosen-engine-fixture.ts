import { vi, Mock } from 'vitest'
import { App } from 'obsidian'
import { AgentsMdRepository } from '../../agents'
import { EditEngine } from '../../engine/edit-engine'
import { NoteOpener } from '../../engine/note-binding/note-opener'
import { SessionRepository } from '../../engine/session-repository'
import { NotesChosenByUserRepository } from '../../engine/turn/repositories/notes-chosen-by-user-repository'
import { TurnCancellationController } from '../../engine/turn/turn-cancellation-controller'
import { AnswerRequest } from '../../engine/waiting/answer-request'
import { NoteChoiceService } from '../../engine/waiting/note-choice-service'
import { UserQuestionService } from '../../engine/waiting/user-question-service'
import { ChatProvider } from '../../model'
import { ChatMessage } from '../../model/providers/models/chat-message'
import { Outcomes } from '../../shared/models/outcome'
import { aSession, aTextTurn, aToolCall, aToolTurn, stepTextOf } from '../builders'
import { FakeCommandRegistry } from '../fake-command-registry'
import { FakeNoteLocator } from '../fake-note-locator'
import { FakeEditor } from '../obsidian/fake-editor'
import { FakeVault } from '../obsidian/fake-vault'
import { FakeWorkspace } from '../obsidian/fake-workspace'
import { anEngine } from './engine-builders'
import { aHarness } from './harness-builder'
import { aProgressPublisher } from './progress-publisher-builder'

export const TODO = 'Journal/Weekly/Week-36/todo.md'
export const SHOPPING = 'Journal/Weekly/Week-36/shopping.md'

type BuildChoiceFn = (
  cancellation: TurnCancellationController,
  chosen: NotesChosenByUserRepository,
) => NoteChoiceService

// A session on note.md with a todo note a glob can find, and every choice,
// question and retarget recorded. Built fresh per test, so the files that
// exercise the pick, the refusals and the questions share one setup.
export class ModelChosenEngineFixture {
  readonly editor = new FakeEditor('# Budget\n\nbody')
  readonly todoEditor = new FakeEditor('# Todo\n\n- [ ] milk\n')
  readonly shoppingEditor = new FakeEditor('# Shopping\n\n- bread\n')
  readonly completeFn: Mock<ChatProvider['complete']> = vi.fn()
  readonly vault = new FakeVault().withNote(TODO, '# Todo\n\n- [ ] milk\n')
  readonly sessions: SessionRepository = aSession()
  noteLocator = new FakeNoteLocator()
    .withOpenNote('note.md', this.editor)
    .withOpenNote(TODO, this.todoEditor)
  readonly retargets: (string | null)[] = []
  readonly asked: string[] = []
  readonly questions: AnswerRequest[] = []
  readonly steps: string[] = []

  engineOf(
    buildChoiceFn: BuildChoiceFn = (_cancellation, chosen) => NoteChoiceService.unasked(chosen),
    answer = '',
    noteOpener: NoteOpener | null = null,
  ): EditEngine {
    return anEngine(
      { complete: this.completeFn },
      {
        sessions: this.sessions,
        noteLocator: this.noteLocator,
        vault: this.vault,
        agentsMdRepository: new AgentsMdRepository(new FakeVault().asVault()),
        harnessToolsService: aHarness({ vault: this.vault, app: ModelChosenEngineFixture.appOf() }),
        noteChoiceService: buildChoiceFn,
        noteOpener,
        userQuestionService: () => this.answering(answer),
        progress: this.recordingPublisher(),
      },
    )
  }

  // Picks the named path when it is offered, so a test states which note the
  // user pointed at rather than wiring a choice per case. A null declines.
  picking(pick: string | null): BuildChoiceFn {
    return (_cancellation, chosen) =>
      NoteChoiceService.of(
        (request) => {
          this.asked.push(...request.candidates)
          return Promise.resolve(request.candidates.includes(pick ?? '') ? pick : null)
        },
        new TurnCancellationController(),
        chosen,
      )
  }

  respondsWith(...turns: ReturnType<typeof aToolTurn>[]): void {
    turns.forEach((turn) => this.completeFn.mockResolvedValueOnce(Outcomes.success(turn)))
    this.completeFn.mockResolvedValue(Outcomes.success(aTextTurn('done')))
  }

  toolResultsOf(callIndex: number): ChatMessage[] {
    return this.completeFn.mock.calls[callIndex][0].filter((message) => message.isToolResult())
  }

  private answering(answer: string): UserQuestionService {
    return UserQuestionService.of((request) => {
      this.questions.push(request)
      return Promise.resolve(answer)
    })
  }

  private recordingPublisher() {
    return aProgressPublisher({
      publishTurnRetargeted: (path) => this.retargets.push(path),
      publishProgressLine: (step) => this.steps.push(stepTextOf(step)),
    })
  }

  private static appOf(): App {
    return {
      ...new FakeCommandRegistry().asApp(),
      workspace: new FakeWorkspace('note.md').asWorkspace(),
    } as unknown as App
  }
}

// A glob rather than a search: this helper exists to put a path in
// PathsReturnedByVaultRepository so open_note will accept it, and a glob does
// that as well as a search did.
export const findsTodo = () =>
  aToolTurn(aToolCall('glob_notes', { pattern: 'Journal/Weekly/Week-36/*.md' }))

export const offersTodo = () =>
  aToolTurn(aToolCall('choose_note', { paths: [TODO], purpose: 'add toilet paper' }))

export const opensTodo = () => aToolTurn(aToolCall('open_note', { path: TODO }))

export const addsItem = () =>
  aToolTurn(
    aToolCall('insert_text', {
      anchor_text: '- [ ] milk',
      position: 'after',
      content: '\n- [ ] toilet paper',
    }),
  )
