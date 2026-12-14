import { SessionRepository } from '../session-repository'
import { CurrentTurnRepository } from '../turn/repositories/current-turn-repository'
import { TurnProgressPublisher } from '../turn-progress-publisher'
import { TargetNoteResolver } from './target-note-resolver'
import { WorkspaceNoteLocator } from './workspace-note-locator'
import { NoteOpenedByObsidianCommand } from '../../commands/models/note-opened-by-obsidian-command'
import { ToolCallOutcome } from '../tool-call-outcome'
import { ProgressLine } from '../progress-line'

// Moves the session and the running turn to a note a tool opened, which both
// open_note and run_command do, and says what run_command's move came to.
export class TargetNoteMover {
  constructor(
    private sessionRepository: SessionRepository,
    private targetNoteResolver: TargetNoteResolver,
    private currentTurnRepository: CurrentTurnRepository,
    private turnProgressPublisher: TurnProgressPublisher,
  ) {}

  // The target follows the note that opened even when it will not resolve:
  // the note it moved from is the one mobile just detached, so keeping it
  // strands the session on a note no retry can reach. A file that is not
  // markdown binds no note, as one the user opens does. False when the path
  // will not resolve: the session moved, the turn cannot write.
  async moveTo(path: string): Promise<boolean> {
    const target = WorkspaceNoteLocator.isMarkdown(path) ? path : null
    this.sessionRepository.bindTo(target)
    this.turnProgressPublisher.publishTurnRetargeted(target)
    // Resolved for the path the tool opened, not the session's: the user moving
    // tabs while this runs rebinds the session, and reading it back would hand
    // the turn an editor showing the note they moved to.
    const maybeNote = await this.targetNoteResolver.resolveOrNothing(path)
    if (maybeNote === null) {
      this.currentTurnRepository.cannotWriteTo(path)
      return false
    }
    this.currentTurnRepository.retargetTo(maybeNote)
    return true
  }

  // A command that opened nothing is refused rather than reported: it reads as a
  // success otherwise, and the counter that stops a loop never sees the repeat.
  async followCommand(
    noteOpenedByObsidianCommand: NoteOpenedByObsidianCommand,
  ): Promise<ToolCallOutcome> {
    const result = await this.publishCommandAndUpdateSessionTargetNote(noteOpenedByObsidianCommand)
    if (noteOpenedByObsidianCommand.rebinds()) return ToolCallOutcome.of(result)
    return ToolCallOutcome.refused(result)
  }

  // The step goes up before the target moves, so the list reads in the order
  // things happened: the command ran, then the session followed the note it
  // opened. The model still reads the fuller text, which has to spell out that
  // the binding moved.
  private async publishCommandAndUpdateSessionTargetNote(
    noteOpenedByObsidianCommand: NoteOpenedByObsidianCommand,
  ): Promise<string> {
    this.turnProgressPublisher.publishProgressLine(
      ProgressLine.commandRan(noteOpenedByObsidianCommand.descriptionForUser()),
    )
    const moved = await this.moveIfOpened(noteOpenedByObsidianCommand.openedPath)
    return noteOpenedByObsidianCommand.descriptionForModel(moved)
  }

  // A command that opened nothing leaves the target where it was, which is not
  // a failure to move it.
  private async moveIfOpened(path: string | null): Promise<boolean> {
    if (path === null) return true
    return this.moveTo(path)
  }
}
