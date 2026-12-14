import { ToolCall } from '../../../model/providers/models/tool-call'
import { NoteReader } from '../../../search'
import { Attempt, Outcomes } from '../../../shared/models/outcome'
import { TargetNoteWriter } from '../../note-editing/target-note-writer'
import { ProgressLine } from '../../progress-line'
import { HarnessToolOutcome, Refusal, TurnState } from '../outcomes/harness-tool-outcome'
import { TextReturned } from '../outcomes/harness-tool-outcomes'
import { NotesReadReport } from './notes-read-report'
import {
  NoteRead,
  NoteReadFailed,
  NoteReadOutcome,
  NoteSkippedForLength,
} from './note-read-outcome'

// The span grep's cap, so one call reads everything a span grep can return.
export const MAX_PATHS_PER_READ = 30
// Over this, a note in a read of several is skipped and named (D8).
export const MAX_BATCHED_NOTE_LENGTH = 20_000

const NOT_A_LIST = 'read_note takes paths as a list of note paths, such as ["Journal/todo.md"]'
const EMPTY = 'paths is empty; send the paths of the notes to read'
const OVER_CAP = `read_note reads at most ${MAX_PATHS_PER_READ} notes per call; send the rest as another read_note call in the same step`

// read_note, for one path or several.
export class NoteReadToolService {
  constructor(
    private noteReader: NoteReader,
    private targetNoteWriter: TargetNoteWriter | null,
  ) {}

  // A list sent as one string passes the required-arguments check, which tests
  // presence only, so its shape is checked here.
  async readNotes(call: ToolCall, turn: TurnState): Promise<HarnessToolOutcome> {
    if (!call.declaresStringsArgument('paths')) return Refusal.of(NOT_A_LIST)
    const paths = [...new Set(call.stringsArgument('paths'))]
    if (paths.length === 0) return Refusal.of(EMPTY)
    if (paths.length > MAX_PATHS_PER_READ) return Refusal.of(OVER_CAP)
    if (paths.length === 1) return this.readOne(paths[0], turn)
    return this.readSeveral(paths, turn)
  }

  // A read the vault answered is proof the note exists, so the path becomes
  // offerable. Without this a path a skill names can be read but never opened,
  // and the model retries the edit it cannot land.
  private async readOne(path: string, turn: TurnState): Promise<HarnessToolOutcome> {
    const contentsOutcome = await this.readContents(path, turn)
    if (contentsOutcome.hasFailed()) return Refusal.of(contentsOutcome.message)
    turn.pathsReturnedByVault.recordPaths([path])
    turn.notesRead.record(path, contentsOutcome.value)
    return new TextReturned(
      NotesReadReport.buildNoteText(path, contentsOutcome.value),
      ProgressLine.read(path),
    )
  }

  // Refused, recording nothing, where nothing was read: the lookup is then not
  // recorded either, so the retry the refusal asks for runs.
  private async readSeveral(
    paths: readonly string[],
    turn: TurnState,
  ): Promise<HarnessToolOutcome> {
    const outcomes = await Promise.all(paths.map((path) => this.readOutcome(path, turn)))
    const notesRead = outcomes.filter((outcome): outcome is NoteRead => outcome.kind === 'read')
    const text = NotesReadReport.buildResult(outcomes)
    if (notesRead.length === 0) return Refusal.of(text)
    outcomes.forEach((outcome) => NoteReadToolService.recordOutcome(outcome, turn))
    const progressLines = notesRead.map((note) => ProgressLine.read(note.path))
    return TextReturned.publishingEach(text, progressLines)
  }

  private async readOutcome(path: string, turn: TurnState): Promise<NoteReadOutcome> {
    const contentsOutcome = await this.readContents(path, turn)
    if (contentsOutcome.hasFailed()) return new NoteReadFailed(path, contentsOutcome.message)
    const contents = contentsOutcome.value
    if (contents.length > MAX_BATCHED_NOTE_LENGTH)
      return new NoteSkippedForLength(path, contents.length)
    return new NoteRead(path, contents)
  }

  // A skipped note is recorded as returned, since the vault answered for it, but
  // not as read: a whole-note write to it needs a read of that note alone first.
  private static recordOutcome(outcome: NoteReadOutcome, turn: TurnState): void {
    switch (outcome.kind) {
      case 'read':
        turn.pathsReturnedByVault.recordPaths([outcome.path])
        turn.notesRead.record(outcome.path, outcome.contents)
        return
      case 'skippedForLength':
        turn.pathsReturnedByVault.recordPaths([outcome.path])
        return
      case 'failed':
        return
    }
  }

  // The turn's own note reads from the editor holding it, every other note from
  // the file (D1). A tab that moved has no editor of the target to read, so the
  // writer answers from the file and the read is stale rather than wrong.
  private async readContents(path: string, turn: TurnState): Promise<Attempt<string>> {
    const target = turn.targetNote()
    if (!this.targetNoteWriter || target?.path !== path) return this.noteReader.read(path)
    return Outcomes.success(
      await this.targetNoteWriter.read(target, turn.wasWrittenThroughEditor(path)),
    )
  }
}
