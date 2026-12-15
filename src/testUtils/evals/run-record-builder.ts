import { TurnResult } from '../../engine'
import { TurnEndingKind } from '../../model'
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

// A run that replied and changed nothing, so a test states only what its check reads.
export const aRunRecord = (fields: Partial<RunRecord> = {}): RunRecord => {
  const turn = aTurnFrom(fields)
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

// A run's one turn, built from the run's own calls, steps, result and answers.
const aTurnFrom = ({ calls, turnSteps, result, answers }: Partial<RunRecord>): TurnRecord =>
  aTurnRecord({
    ...(calls && { calls }),
    ...(turnSteps !== undefined && { turnSteps }),
    ...(result && { result }),
    ...(answers && { answers }),
  })

export const aRecordedCall = (
  name: string,
  args: Record<string, unknown> = {},
  result = '',
  refused = false,
): RecordedToolCall => ({ name, args, result, refused })
