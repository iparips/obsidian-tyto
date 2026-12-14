import { ChatMessage } from '../../../../model/providers/models/chat-message'
import { TurnEndingKind } from '../../../../model'
import { RecordedEnding } from '../../models/record/recorded-ending'
import { RecordedTurnStep } from '../../models/record/recorded-turn-step'
import { TranscriptSource } from '../../models/transcript-source'
import { CallsOfStep } from './calls-of-step'

// What one turn step sends and gets back, read off the two history slices it
// sits between. ToolCallExecutor appends the model's answer after the step is
// recorded, so a step's own answer opens the next step's slice.
export interface TurnStepHistory {
  sent: readonly ChatMessage[]
  answered: readonly ChatMessage[]
  // Only the session's last step has any: every earlier step is followed by one
  // whose Request block renders what came after it.
  harnessNotes: readonly ChatMessage[]
}

// Which slices of the chat history a turn step is written from, apart from how
// the turn's section lays them out.
export class TurnStepHistoryReader {
  constructor(private readonly source: TranscriptSource) {}

  // The step's own answer opens the next step's history slice, so a step is
  // written from the slice it was sent and the one after it.
  getHistoryOf(
    step: RecordedTurnStep,
    next: RecordedTurnStep | undefined,
    ending: RecordedEnding | null,
  ): TurnStepHistory {
    return {
      sent: this.slice(step),
      answered: this.answered(step, next, ending),
      harnessNotes: this.harnessNotesAfter(step),
    }
  }

  // ToolCallExecutor appends the model's call message and then each result, so
  // a step's calls and their answers land in the same slice: the one the step
  // after it was sent, which is where its Response block already reads them.
  getCallsOf(step: RecordedTurnStep, next: RecordedTurnStep | undefined): CallsOfStep {
    const answered = next ? this.slice(next) : this.tail(step)
    return new CallsOfStep(
      step.position.step,
      answered.flatMap((message) => message.toolCalls),
      resultsByCallId(answered),
    )
  }

  // Every step but the session's last is followed by one whose Request block
  // carries the messages after it, since a recorded step opens where the one
  // before it closed. The last has no such step, so a retarget appended once
  // the session went idle is only written if its Harness block says it.
  private harnessNotesAfter(step: RecordedTurnStep): readonly ChatMessage[] {
    if (step !== this.source.record.steps.at(-1)) return []
    return this.tail(step).filter((message) => message.isSystem())
  }

  // The last step has no step after it, so its answer sits in the tail. On four
  // of the six endings TurnEndingService closes that tail with the turn's own
  // note, which is the harness speaking rather than the model. Replied, Answered
  // and an exhausted turn's summary close it with the model's own words, so all keep it whole.
  private answered(
    step: RecordedTurnStep,
    next: RecordedTurnStep | undefined,
    ending: RecordedEnding | null,
  ): readonly ChatMessage[] {
    if (next) return this.slice(next)
    const tail = this.tail(step)
    if (!ending || TurnStepHistoryReader.closesWithTheModelsOwnWords(ending)) return tail
    return tail.slice(0, TurnStepHistoryReader.lastModelNoteAt(tail))
  }

  private static closesWithTheModelsOwnWords(ending: RecordedEnding): boolean {
    return (
      ending.kind === TurnEndingKind.Replied ||
      ending.kind === TurnEndingKind.Answered ||
      ending.kind === TurnEndingKind.Exhausted
    )
  }

  private static lastModelNoteAt(tail: readonly ChatMessage[]): number {
    const at = tail.findLastIndex((message) => isModelText(message))
    return at === -1 ? tail.length : at
  }

  private slice(step: RecordedTurnStep): readonly ChatMessage[] {
    return this.source.chatHistory.slice(step.ranges.history.first, step.ranges.history.last + 1)
  }

  // What a step got back when no step of its own turn follows it: the messages
  // the turn appended once the loop stopped. Bounded by the next step of the
  // session rather than running to the end of the history, since a turn that
  // replied is followed by the next turn's work and that belongs to that turn.
  private tail(step: RecordedTurnStep): readonly ChatMessage[] {
    return this.source.chatHistory.slice(step.ranges.history.last + 1, this.nextStepStartsAt(step))
  }

  // Undefined where nothing follows, which slices to the end of the history.
  private nextStepStartsAt(step: RecordedTurnStep): number | undefined {
    const at = this.source.record.steps.indexOf(step)
    return this.source.record.steps[at + 1]?.ranges.history.first
  }
}

// The turn's own closing note, which carries no tool calls and is neither the
// utterance nor a tool result.
const isModelText = (message: ChatMessage): boolean =>
  !message.hasToolCalls() && !message.isUser() && !message.isToolResult() && !message.isSystem()

// A result names the call it answers by id, which is what pairs the two without
// anything new being recorded.
const resultsByCallId = (messages: readonly ChatMessage[]): ReadonlyMap<string, string> =>
  new Map(
    messages
      .filter((message) => message.isToolResult())
      .map((message) => [message.toolCallId, message.content]),
  )
