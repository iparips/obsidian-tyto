import { ToolCall } from '../../../../model/providers/models/tool-call'

// One step's calls paired with what each returned, which is what the same-result
// test needs. The results sit in the next step's slice, so a step's calls and
// their answers are gathered either side of the step boundary.
export class CallsOfStep {
  constructor(
    readonly step: number,
    readonly calls: readonly ToolCall[],
    readonly resultsByCallId: ReadonlyMap<string, string>,
  ) {}
}
