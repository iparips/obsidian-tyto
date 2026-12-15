import { ChatMessage } from '../../model/providers/models/chat-message'
import { ToolCall } from '../../model/providers/models/tool-call'
import { RepeatedRefusalCounter } from './spending/repeated-refusal-counter'
import { SessionRepository } from '../session-repository'
import { ToolDispatcher } from '../tool-dispatcher'
import { TurnProgressPublisher } from '../turn-progress-publisher'
import { CurrentTurnRepository } from './repositories/current-turn-repository'
import { ProgressLine } from '../progress-line'
import { ToolCallOutcome } from '../tool-call-outcome'

const SECOND_EDIT_REFUSAL =
  'One edit per step. The note is read at the start of each step, so a second ' +
  'edit here would anchor against a note the first one changed. Send this edit ' +
  'on the next step, or use write_note to make a scattered edit in one call.'

const movedTargetRefusalFor = (openedPath: string | null, previousPath: string | null): string =>
  `One note per step. Running that opened ${openedPath}, and the note this step ` +
  `was read against was ${previousPath}, so this call would act on a note you ` +
  `have not been shown. Send it on the next step, which reads ${openedPath} first.`

const REPEATED_LOOKUP_REFUSAL =
  'You sent this call already this turn, and nothing has been written since, so ' +
  'it would return what it returned then. Act on that result, or ask something ' +
  'different; sending this again ends the turn.'

// One of the two outward calls a step makes: running back what the model asked
// for. What asked for it is ModelService.
export class ToolCallExecutor {
  constructor(
    private sessionRepository: SessionRepository,
    private currentTurnRepository: CurrentTurnRepository,
    private toolDispatcher: ToolDispatcher,
    private turnProgressPublisher: TurnProgressPublisher,
  ) {}

  // The first answer the batch published, or null where it published none. Held
  // while the rest of the batch runs rather than returned from inside the loop,
  // so every call still runs and the history keeps a result for each.
  async executeToolCalls(
    toolCalls: ToolCall[],
    refusals: RepeatedRefusalCounter,
    spokenContent = '',
  ): Promise<string | null> {
    this.sessionRepository.appendChatMessage(ChatMessage.modelToolCalls(toolCalls, spokenContent))
    refusals.startStep()
    let editApplied = false
    let answerEndingTheTurn: string | null = null
    const targetAtStepStart = this.sessionRepository.targetNote()
    // eslint-disable-next-line no-restricted-syntax -- Each call finishes before the next is guarded
    for (const call of toolCalls) {
      const answered = await this.runOrRefuse(call, targetAtStepStart, editApplied, refusals)
      answerEndingTheTurn = answerEndingTheTurn ?? answered
      editApplied = editApplied || call.isEditTool()
    }
    return answerEndingTheTurn
  }

  // The guards in the order they apply: a moved target, then a second edit,
  // then a repeated lookup. A call none of them stops runs.
  private async runOrRefuse(
    call: ToolCall,
    targetAtStepStart: string | null,
    editApplied: boolean,
    refusals: RepeatedRefusalCounter,
  ): Promise<string | null> {
    if (this.hasTargetMovedFrom(targetAtStepStart)) this.refuseAfterMove(call, targetAtStepStart)
    else if (this.isSecondEditIn(call, editApplied)) this.refuseSecondEdit(call)
    else if (this.isRepeatedLookup(call)) this.refuseRepeatedLookup(call, refusals)
    else return this.executeToolCall(call, refusals)
    return null
  }

  // The step's own target, not the last call's: the note ModelService read at
  // the step's start is what every call in the step is anchored against. The
  // session's target rather than the turn's, since a retarget to a path that
  // will not resolve binds the session and leaves the turn's note where it was.
  private hasTargetMovedFrom(targetAtStepStart: string | null): boolean {
    return this.sessionRepository.targetNote() !== targetAtStepStart
  }

  // Not recorded against RepeatedRefusalCounter, for the reason refuseSecondEdit
  // gives: a batch of three commands produces this one twice.
  private refuseAfterMove(call: ToolCall, targetAtStepStart: string | null): void {
    const openedPath = this.sessionRepository.targetNote()
    this.refuse(call, movedTargetRefusalFor(openedPath, targetAtStepStart))
  }

  private isSecondEditIn(call: ToolCall, editApplied: boolean): boolean {
    return call.isEditTool() && editApplied
  }

  // Not recorded against RepeatedRefusalCounter: two identical refusals end a
  // turn, and a batch of three edits produces this one twice.
  private refuseSecondEdit(call: ToolCall): void {
    this.refuse(call, SECOND_EDIT_REFUSAL)
  }

  private isRepeatedLookup(call: ToolCall): boolean {
    return call.isLookup() && this.currentTurnRepository.lookupsAnswered.hasAnswered(call)
  }

  // Recorded against RepeatedRefusalCounter, unlike the two above: the reason
  // is the same for every repeat, so a second one in a row ends the turn stuck.
  private refuseRepeatedLookup(call: ToolCall, refusals: RepeatedRefusalCounter): void {
    this.refuse(call, REPEATED_LOOKUP_REFUSAL)
    refusals.record(REPEATED_LOOKUP_REFUSAL)
  }

  private refuse(call: ToolCall, reason: string): void {
    this.turnProgressPublisher.publishProgressLine(ProgressLine.refused(call.name, reason))
    this.sessionRepository.appendChatMessage(ChatMessage.toolCallRefusal(call.id, reason))
  }

  private async executeToolCall(
    call: ToolCall,
    refusals: RepeatedRefusalCounter,
  ): Promise<string | null> {
    const toolCallOutcome = await this.toolDispatcher.execute(call)
    this.sessionRepository.appendChatMessage(toolCallOutcome.buildChatMessage(call.id))
    this.currentTurnRepository.storeCursorPositionAndWrittenNote(toolCallOutcome.editEndPosition)
    this.recordLookups(call, toolCallOutcome)
    refusals.record(toolCallOutcome.refusal ?? null)
    return toolCallOutcome.answerEndingTheTurn ?? null
  }

  // A refused lookup is not recorded, so the retry its refusal asks for runs.
  private recordLookups(call: ToolCall, toolCallOutcome: ToolCallOutcome): void {
    const lookups = this.currentTurnRepository.lookupsAnswered
    if (toolCallOutcome.editEndPosition !== undefined) lookups.clear()
    else if (call.isLookup() && toolCallOutcome.refusal === undefined) lookups.recordAnswered(call)
  }
}
