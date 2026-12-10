import { CallExpectation, ToolCallExpectations } from '../case/eval-case'
import { ToolNames } from '../case/tool-names'
import { RecordedToolCall, TurnRecord } from '../run/run-record'
import { CheckedAssertion } from './checked-assertion'
import { ArgumentMatch } from './argument-match'

// The tool_calls section, read from the recorded calls in order: a whole run's, or one turn's.
export class ToolCallCheck {
  static check(expected: ToolCallExpectations | null, record: TurnRecord): CheckedAssertion[] {
    if (expected === null) return []
    const calls = record.calls
    return [
      ...expected.called.map((tool) => ToolCallCheck.checkCalled(tool, calls)),
      ...expected.notCalled.map((tool) => ToolCallCheck.checkNotCalled(tool, calls)),
      ...expected.before.map(([first, second]) => ToolCallCheck.checkBefore(first, second, calls)),
      ...expected.oneOf.map(([one, other]) => ToolCallCheck.checkOneOf(one, other, calls)),
      ...expected.calledWith.map((call) => ToolCallCheck.checkCalledWith(call, calls)),
      ...(expected.noEdit ? [ToolCallCheck.checkNotCalled(ToolNames.EDIT, calls, 'no_edit')] : []),
      ...ToolCallCheck.checkTurnSteps(expected.maxTurnSteps, record.turnSteps),
    ]
  }

  private static checkCalled(tool: string, calls: readonly RecordedToolCall[]): CheckedAssertion {
    const held = ToolCallCheck.findFirst(tool, calls) !== -1
    return CheckedAssertion.of(
      held,
      'tool_calls',
      'called',
      `${tool} called`,
      ToolCallCheck.describe(calls),
    )
  }

  // Refused calls count: a question that reached for an edit tool is the defect.
  private static checkNotCalled(
    tool: string,
    calls: readonly RecordedToolCall[],
    assertion = 'not_called',
  ): CheckedAssertion {
    const at = ToolCallCheck.findFirst(tool, calls)
    const actual = at === -1 ? 'not called' : `${calls[at].name} at call ${at + 1}`
    return CheckedAssertion.of(at === -1, 'tool_calls', assertion, `${tool} not called`, actual)
  }

  // The first a precedes the first b; either absent breaks it.
  private static checkBefore(
    first: string,
    second: string,
    calls: readonly RecordedToolCall[],
  ): CheckedAssertion {
    const firstAt = ToolCallCheck.findFirst(first, calls)
    const secondAt = ToolCallCheck.findFirst(second, calls)
    const held = firstAt !== -1 && secondAt !== -1 && firstAt < secondAt
    const actual = `${ToolCallCheck.describeAt(first, firstAt)}, ${ToolCallCheck.describeAt(second, secondAt)}`
    return CheckedAssertion.of(held, 'tool_calls', 'before', `${first} before ${second}`, actual)
  }

  private static checkOneOf(
    one: string,
    other: string,
    calls: readonly RecordedToolCall[],
  ): CheckedAssertion {
    const called = [one, other].filter((tool) => ToolCallCheck.findFirst(tool, calls) !== -1)
    const actual = called.length === 0 ? 'neither called' : `${called.join(' and ')} called`
    return CheckedAssertion.of(
      called.length === 1,
      'tool_calls',
      'one_of',
      `exactly one of ${one} and ${other}`,
      actual,
    )
  }

  private static checkCalledWith(
    expected: CallExpectation,
    calls: readonly RecordedToolCall[],
  ): CheckedAssertion {
    const named = calls.filter((call) => ToolNames.matches(expected.tool, call.name))
    const held = named.some((call) => ArgumentMatch.matches(expected.args, call.args))
    const actual =
      named.length === 0
        ? `${expected.tool} not called`
        : named.map((call) => JSON.stringify(call.args)).join('; ')
    return CheckedAssertion.of(
      held,
      'tool_calls',
      'called_with',
      `${expected.tool} with ${JSON.stringify(expected.args)}`,
      actual,
    )
  }

  private static checkTurnSteps(cap: number | null, steps: number): CheckedAssertion[] {
    if (cap === null) return []
    return [
      CheckedAssertion.of(
        steps <= cap,
        'tool_calls',
        'max_turn_steps',
        `at most ${cap} steps`,
        `${steps} steps`,
      ),
    ]
  }

  private static findFirst(tool: string, calls: readonly RecordedToolCall[]): number {
    return calls.findIndex((call) => ToolNames.matches(tool, call.name))
  }

  private static describeAt(tool: string, at: number): string {
    return at === -1 ? `${tool} not called` : `${tool} at call ${at + 1}`
  }

  private static describe(calls: readonly RecordedToolCall[]): string {
    return calls.length === 0 ? 'no calls' : calls.map((call) => call.name).join(', ')
  }
}
