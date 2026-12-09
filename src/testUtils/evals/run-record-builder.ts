import { TurnResult } from '../../engine/turn/ending/turn-result'
import { TurnEndingKind } from '../../engine/turn/ending/turn-ending-kind'
import { Outcomes } from '../../shared/models/outcome'
import { RecordedToolCall, RunRecord } from './run/run-record'

// A run that replied and changed nothing, so a test states only what its check reads.
export const aRunRecord = (fields: Partial<RunRecord> = {}): RunRecord => ({
  calls: [],
  turnSteps: 1,
  result: TurnResult.of(TurnEndingKind.Replied, Outcomes.success('done')),
  notesBefore: new Map(),
  notesAfter: new Map(),
  createdByCommands: [],
  unscriptedAsks: [],
  answers: [],
  transcript: '',
  timedOut: false,
  providerCalls: [],
  ...fields,
})

export const aRecordedCall = (
  name: string,
  args: Record<string, unknown> = {},
  result = '',
  refused = false,
): RecordedToolCall => ({ name, args, result, refused })
