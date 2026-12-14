import { TurnResult } from '../../../engine/turn/ending/turn-result'
import { ProviderCall } from '../../../session/transcript/models/record/provider-call'

export interface RecordedToolCall {
  name: string
  args: Record<string, unknown>
  result: string
  refused: boolean
}

// An answer as it reached the panel, after the harness checked its sources.
export interface PublishedAnswer {
  text: string
  sources: readonly string[]
}

// What one turn of a run leaves for the per-turn checks.
export interface TurnRecord {
  calls: readonly RecordedToolCall[]
  turnSteps: number
  result: TurnResult
  // Every answer that reached the panel, in order. A refused answer_from_search publishes none.
  answers: readonly PublishedAnswer[]
}

// What one run of a case leaves for the checks and the logs. Its calls, steps
// and answers span every turn; its result is the last turn's.
export interface RunRecord extends TurnRecord {
  // One per turn that ran, in order.
  turns: readonly TurnRecord[]
  notesBefore: ReadonlyMap<string, string>
  notesAfter: ReadonlyMap<string, string>
  // Notes a command created during the run, which changed_only allows by default.
  createdByCommands: readonly string[]
  unscriptedAsks: readonly string[]
  // The plugin's transcript of the run, as the panel's copy button builds it.
  transcript: string
  // True when the run passed its time limit and was cancelled.
  timedOut: boolean
  // Each step's provider call, in step order, for the run summary's medians.
  providerCalls: readonly ProviderCall[]
}
