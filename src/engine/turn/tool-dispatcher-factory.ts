import { SkillRepository } from '../../skills'
import { SessionRepository } from '../session-repository'
import { TargetNoteResolver } from '../note-binding/target-note-resolver'
import { TargetNoteMover } from '../note-binding/target-note-mover'
import { NoteOpener } from '../note-binding/note-opener'
import { TargetNoteWriter } from '../note-editing/target-note-writer'
import { HarnessToolsService } from '../tools/harness-tools-service'
import { NoteEditTool } from '../tools/note-edit-tool'
import { AnswerFromSearchTool } from '../tools/answer-from-search-tool'
import { SkillLoadTool } from '../tools/skill-load-tool'
import { AskUserTool } from '../tools/ask-user-tool'
import { ToolCallGate } from '../tool-call-gate'
import { ToolDispatcher } from '../tool-dispatcher'
import { TurnProgressPublisher } from '../turn-progress-publisher'
import { NoteChoiceService } from '../waiting/note-choice-service'
import { UserQuestionService } from '../waiting/user-question-service'
import { CurrentTurnRepository } from './repositories/current-turn-repository'
import { TurnCancellationController } from './turn-cancellation-controller'

// The two things a turn parks on, built together so a cancellation reaches both
// or neither.
export interface TurnAskersService {
  noteChoiceService: NoteChoiceService
  userQuestionService: UserQuestionService
}

// Builds each turn's dispatcher and the parts it routes to, from what the
// session holds.
export class ToolDispatcherFactory {
  // eslint-disable-next-line max-params -- The session parts each turn's dispatcher is built from
  constructor(
    private sessionRepository: SessionRepository,
    private targetNoteResolver: TargetNoteResolver,
    private skillRepository: SkillRepository,
    private targetNoteWriter: TargetNoteWriter,
    private harnessToolsService: HarnessToolsService,
    private turnProgressPublisher: TurnProgressPublisher,
    private noteOpener: NoteOpener | null,
  ) {}

  build(
    repository: CurrentTurnRepository,
    cancellation: TurnCancellationController,
    askers: TurnAskersService,
  ): ToolDispatcher {
    return new ToolDispatcher(
      new NoteEditTool(this.targetNoteWriter, repository, askers.noteChoiceService),
      this.harnessToolsService,
      this.turnProgressPublisher,
      repository,
      cancellation,
      askers.noteChoiceService,
      new ToolCallGate(this.harnessToolsService, repository, this.turnProgressPublisher),
      this.answerFromSearchToolFor(repository),
      new SkillLoadTool(this.skillRepository, repository, this.turnProgressPublisher),
      this.targetNoteMoverFor(repository),
      new AskUserTool(askers.userQuestionService, this.turnProgressPublisher),
      this.noteOpener,
    )
  }

  private answerFromSearchToolFor(repository: CurrentTurnRepository): AnswerFromSearchTool {
    return new AnswerFromSearchTool(
      this.harnessToolsService,
      this.sessionRepository,
      repository,
      this.turnProgressPublisher,
    )
  }

  private targetNoteMoverFor(repository: CurrentTurnRepository): TargetNoteMover {
    return new TargetNoteMover(
      this.sessionRepository,
      this.targetNoteResolver,
      repository,
      this.turnProgressPublisher,
    )
  }
}
