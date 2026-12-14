import { ToolCall } from '../../model/providers/models/tool-call'
import { EditOperation } from '../note-editing/note-editor'
import { WriteOutcome, TargetNoteWriter } from '../note-editing/target-note-writer'
import { NoteChoiceService } from '../waiting/note-choice-service'
import { NoteOperationParser } from '../note-editing/note-operation-parser'
import { OpenNote } from '../note-editing/open-note'
import { CurrentTurnRepository } from '../turn/repositories/current-turn-repository'
import { ToolCallOutcome } from '../tool-call-outcome'

export class NoteEditTool {
  constructor(
    private targetNoteWriter: TargetNoteWriter,
    private currentTurnRepository: CurrentTurnRepository,
    private noteChoiceService: NoteChoiceService,
  ) {}

  async execute(call: ToolCall): Promise<ToolCallOutcome> {
    const refused = this.currentTurnRepository.refusedOpen()
    if (refused)
      return ToolCallOutcome.of(
        `your open of ${refused} was refused, so it is not the note this edit would reach; call choose_note with it, open it, then edit. Never edit the note bound from an earlier turn`,
      )
    const unwritable = this.currentTurnRepository.unwritableNote()
    if (unwritable)
      return ToolCallOutcome.of(
        `${unwritable} is not editable yet; stop and tell the user to open it`,
      )
    const note = this.currentTurnRepository.targetNote()
    if (!note)
      return ToolCallOutcome.of('no note is open; tell the user to open one before editing')
    return this.callToolOnNote(call, note)
  }

  private async callToolOnNote(call: ToolCall, note: OpenNote): Promise<ToolCallOutcome> {
    const parsed = NoteOperationParser.parse(call)
    if (parsed.hasFailed()) return ToolCallOutcome.of(`invalid arguments: ${parsed.message}`)
    if (!call.isWriteNote()) return this.applyOperation(call.name, parsed.value, note)
    return this.applyGuardedWrite(call, parsed.value, note)
  }

  // The two refusals come before the confirmation, so a user is only asked
  // about a write that is current: asking about one already doomed spends a
  // prompt on nothing.
  private async applyGuardedWrite(
    call: ToolCall,
    op: EditOperation,
    note: OpenNote,
  ): Promise<ToolCallOutcome> {
    const refusal = await this.refuseUncurrentWrite(note)
    if (refusal) return refusal
    if (!(await this.noteChoiceService.confirmsWrite(note.path)))
      return ToolCallOutcome.of(`the user declined the write to ${note.path}`)
    return this.applyOperation(call.name, op, note)
  }

  // A rewrite applies whatever it is given where an anchor fails loudly, so it
  // is refused unless the model read this note this turn and the note still
  // matches what that read returned.
  //
  // The read is the one the harness recorded, not a copy the model sends back:
  // a model copying a long note loses whitespace the same way on every attempt,
  // so a refusal it caused could never be cleared by re-reading.
  private async refuseUncurrentWrite(note: OpenNote): Promise<ToolCallOutcome | null> {
    if (!this.currentTurnRepository.notesRead.includes(note.path))
      return ToolCallOutcome.of(
        `call read_note on ${note.path} in this turn before writing the whole of it`,
      )
    const contentsRead = this.currentTurnRepository.notesRead.getContentsRead(note.path)
    if ((await this.readNote(note)) !== contentsRead)
      return ToolCallOutcome.of(
        `${note.path} has changed since you read it; read it again and rewrite from what it says now`,
      )
    return null
  }

  // The bare string `applied` carried no tense and no target, so a batch gave
  // the model two identical results and it read one as an earlier edit. Naming
  // the path fixed the target but not the ordering: every result still read as
  // a standing fact about the note, and a turn answered its own applied edit
  // with "I've already converted the line", reporting what it had just written
  // as something it found.
  //
  // Numbered rather than phrased as recency. A result stays in the history for
  // the rest of the session, so "just now" is true when written and false a
  // step later, and a history of results all claiming to be the latest tells
  // the model less than none of them would. A number is fixed when written and
  // stays true, and the prompt turns it back into recency: an edit carrying the
  // current turn's number is one the model made this turn.
  //
  // Both coordinates, because neither alone is unique. The turn number repeats
  // across the edits of one turn, and the edit ordinal restarts each turn. A
  // step index would not do either: a batch of three edits is one step.
  //
  // A failure names the path for the same reason, and needs it more: the model
  // anchors against a note it opened several steps ago, while the target has
  // since moved to whatever the last command opened. "Anchor not found" alone
  // reads as a wrong anchor, so the model lengthens it and is refused again,
  // where the anchor was right and the note underneath it was not.
  //
  // The content is not echoed: the model sent it one message earlier, and a
  // dictated paragraph makes that cost unbounded. The path and the line are
  // short and fixed-cost, and are what the model cannot infer.
  private async applyOperation(
    tool: string,
    op: EditOperation,
    note: OpenNote,
  ): Promise<ToolCallOutcome> {
    const result = await this.writeRecordingThePath(note, op)
    if (result.applied)
      return ToolCallOutcome.edited(
        `turn ${this.currentTurnRepository.turnNumber}, edit ${this.currentTurnRepository.countEditApplied()}: ${tool} applied to ${note.path}, ending at line ${result.endedAt.line + 1}`,
        result.endedAt,
        result.wroteThrough,
        'applied',
      )
    return NoteEditTool.refusalOf(result.reason, op, note.path)
  }

  private static refusalOf(
    reason: 'noMatch' | 'multipleMatches',
    op: EditOperation,
    path: string,
  ): ToolCallOutcome {
    const anchor = NoteEditTool.anchorOf(op)
    if (reason === 'noMatch')
      return ToolCallOutcome.of(`anchor ${anchor} not found in ${path}, the note this edit reached`)
    return ToolCallOutcome.of(
      `anchor ${anchor} matches multiple places in ${path}; use a longer anchor`,
    )
  }

  // A step carrying several edits refuses each the same way, so the anchor is
  // what says which call failed. Only its first line is quoted: an anchor runs
  // to several lines, and the whole of one would wrap the message and repeat
  // what the model sent a message earlier.
  private static anchorOf(op: EditOperation): string {
    if (op.kind !== 'replace' && op.kind !== 'insert') return 'for this edit'
    const [firstLine, ...rest] = op.anchor.split('\n')
    return rest.length > 0 ? `"${firstLine}..."` : `"${firstLine}"`
  }

  // The record is what lets the next trust test flush this view before it
  // compares, so it is written here rather than left to the caller to remember.
  private async writeRecordingThePath(note: OpenNote, op: EditOperation): Promise<WriteOutcome> {
    const wroteThroughEditor = this.currentTurnRepository.wasWrittenThroughEditor(note.path)
    const result = await this.targetNoteWriter.write(note, op, wroteThroughEditor)
    if (result.applied && result.wroteThrough === 'editor')
      this.currentTurnRepository.recordWrittenThroughEditor(note.path)
    return result
  }

  private async readNote(note: OpenNote): Promise<string> {
    return this.targetNoteWriter.read(
      note,
      this.currentTurnRepository.wasWrittenThroughEditor(note.path),
    )
  }
}
