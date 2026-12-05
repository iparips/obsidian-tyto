import { TurnResult } from '../../../engine/turn/ending/turn-result'

export interface RecordedToolCall {
  name: string
  args: Record<string, unknown>
  result: string
}

// What one run of a case leaves for the checks and the logs.
export interface RunRecord {
  calls: readonly RecordedToolCall[]
  turnSteps: number
  result: TurnResult
  notesBefore: ReadonlyMap<string, string>
  notesAfter: ReadonlyMap<string, string>
  // Notes a command created during the run, which changed_only allows by default.
  createdByCommands: readonly string[]
  unscriptedAsks: readonly string[]
  // The plugin's transcript of the run, as the panel's copy button builds it.
  transcript: string
  // True when the run passed its time limit and was cancelled.
  timedOut: boolean
}
