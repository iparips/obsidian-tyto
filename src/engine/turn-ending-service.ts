import { EditorPosition } from 'obsidian'
import { ChatMessage } from '../model/providers/models/chat-message'
import { ChatTurn } from '../model/providers/models/chat-turn'
import { Cancelled, Failure, Outcome, Outcomes } from '../shared/models/outcome'
import { TargetNoteWriter } from './note-editing/target-note-writer'
import { OpenNote } from './note-editing/open-note'
import { TurnOutcomes } from './turn/ending/turn-outcomes'
import { TurnEndingKind } from '../model'
import { EndedTurn, TurnStepOutcomes } from './turn/ending/turn-step-outcome'
import { SessionRepository } from './session-repository'
import { SpokenToolCall } from './turn/ending/spoken-tool-call'

// The ways a turn ends that write what happened to the history before
// returning, so the next turn reads how the last one finished rather than
// finding the record stopping mid-sentence. The rest are TurnOutcomes.
// Each names the ending it is, so the runner reads the decision rather than
// making it a second time from the same answer.
export class TurnEndingService {
  constructor(
    private sessionRepository: SessionRepository,
    private targetNoteWriter: TargetNoteWriter,
  ) {}

  // The model said its piece, so the summary is the answer and the cursor
  // follows the last edit the turn made.
  //
  // A reply carrying neither words nor tool calls is not one of those. The
  // provider rejects an assistant message with both empty, so appending it
  // would end this turn and every turn after it: the history travels with the
  // session, and nothing but a reset would clear it.
  endTurnWithModelUtterance(
    summary: string,
    note: OpenNote | null,
    editEndPosition: EditorPosition | null,
  ): EndedTurn {
    if (summary.trim() === '') return TurnEndingService.endTurnAsEmptyReply()
    this.sessionRepository.appendChatMessage(ChatMessage.model(summary))
    if (note && editEndPosition) this.targetNoteWriter.focusEdit(note, editEndPosition)
    return TurnStepOutcomes.endedTurn(TurnEndingKind.Replied, Outcomes.success(summary))
  }

  // The answer is the turn's reply, so the history keeps it rather than the
  // restatement a further step would have written. No cursor moves: a turn that
  // answered from search wrote nothing to follow.
  endTurnWithAnswer(answer: string): EndedTurn {
    if (answer.trim() === '') return TurnEndingService.endTurnAsEmptyReply()
    this.sessionRepository.appendChatMessage(ChatMessage.model(answer))
    return TurnStepOutcomes.endedTurn(TurnEndingKind.Answered, Outcomes.success(answer))
  }

  // Nothing is appended, so the session stays usable and the user can retry.
  private static endTurnAsEmptyReply(): EndedTurn {
    return TurnStepOutcomes.endedTurn(
      TurnEndingKind.Failed,
      Outcomes.failure(
        'chat',
        'The model returned an empty reply. Nothing was written. Say it again, or rephrase it.',
      ),
    )
  }

  // Before the result reaches the panel, so the save the panel makes on it carries the ending.
  recordEnding(kind: TurnEndingKind): void {
    this.sessionRepository.recordTurnEnding(kind)
  }

  endTurnAsCancelled(notesWritten: readonly string[]): EndedTurn {
    this.sessionRepository.appendChatMessage(
      ChatMessage.model(TurnOutcomes.cancelledNote(notesWritten)),
    )
    return TurnStepOutcomes.endedTurn(
      TurnEndingKind.Cancelled,
      Outcomes.cancelled('chat', notesWritten),
    )
  }

  // The model's report on a spent turn, asked with tools off. Anything but words
  // for the user leaves the harness line to stand alone, and the history untouched.
  endTurnAsExhausted(
    answer: Outcome<ChatTurn>,
    maxIterations: number,
    notesWritten: readonly string[],
  ): EndedTurn {
    if (TurnEndingService.wasCancelled(answer)) return this.endTurnAsCancelled(notesWritten)
    const summary = TurnEndingService.getSummary(answer)
    if (summary === null) return TurnOutcomes.exhausted(maxIterations)
    this.sessionRepository.appendChatMessage(ChatMessage.model(summary))
    return TurnOutcomes.exhaustedAfterSummary(maxIterations, summary)
  }

  private static wasCancelled(answer: Outcome<ChatTurn>): boolean {
    return !answer.succeeded() && !answer.hasFailed()
  }

  // A cheap model with tools off may write the call it wanted as text, which
  // must not reach the user as the summary.
  private static getSummary(answer: Outcome<ChatTurn>): string | null {
    if (!answer.succeeded() || !answer.value.isText()) return null
    const content = answer.value.content
    if (content.trim() === '' || SpokenToolCall.inReply(content).wasSpoken()) return null
    return content
  }

  // An aborted request is the user's cancel arriving mid-flight, so the turn
  // ends the way a cancel between calls does rather than as a chat failure.
  // Which of the two it was is decided here and nowhere else: the runner reads
  // the kind off what comes back.
  endTurnAsUnfinished(
    answer: Failure<ChatTurn> | Cancelled<ChatTurn>,
    notesWritten: readonly string[],
  ): EndedTurn {
    if (answer.hasFailed())
      return TurnStepOutcomes.endedTurn(
        TurnEndingKind.Failed,
        Outcomes.failure(answer.step, answer.message),
      )
    return this.endTurnAsCancelled(notesWritten)
  }
}
