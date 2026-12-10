import { TurnResult } from '../../engine/turn/ending/turn-result'
import { TurnEndingKind } from '../../engine/turn/ending/turn-ending-kind'
import { Outcomes } from '../../shared/models/outcome'
import { RecordedToolCall, RunRecord, TurnRecord } from './run/run-record'

// A turn that replied, so a test states only what its check reads.
export const aTurnRecord = (fields: Partial<TurnRecord> = {}): TurnRecord => ({
  calls: [],
  turnSteps: 1,
  result: TurnResult.of(TurnEndingKind.Replied, Outcomes.success('done')),
  answers: [],
  ...fields,
})

// A run that replied and changed nothing, so a test states only what its check
// reads. Its one turn is built from its own calls, steps, result and answers.
export const aRunRecord = (fields: Partial<RunRecord> = {}): RunRecord => {
  const { calls, turnSteps, result, answers } = fields
  const turn = aTurnRecord({
    ...(calls && { calls }),
    ...(turnSteps !== undefined && { turnSteps }),
    ...(result && { result }),
    ...(answers && { answers }),
  })
  return {
    ...turn,
    turns: [turn],
    notesBefore: new Map(),
    notesAfter: new Map(),
    createdByCommands: [],
    unscriptedAsks: [],
    transcript: '',
    timedOut: false,
    providerCalls: [],
    ...fields,
  }
}

export const aRecordedCall = (
  name: string,
  args: Record<string, unknown> = {},
  result = '',
  refused = false,
): RecordedToolCall => ({ name, args, result, refused })
