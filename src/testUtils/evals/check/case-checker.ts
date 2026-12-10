import { TurnEndingKind } from '../../../engine/turn/ending/turn-ending-kind'
import { EvalCase, TurnExpectations } from '../case/eval-case'
import { RunRecord, TurnRecord } from '../run/run-record'
import { CheckedAssertion } from './checked-assertion'
import { ConversationCheck } from './conversation-check'
import { RunErrored, RunFailed, RunOutcome, RunPassed } from './run-outcome'
import { ToolCallCheck } from './tool-call-check'
import { VaultCheck } from './vault-check'

// Judges one run against its case. A provider failure is an error, not the model's failure (FR15).
export class CaseChecker {
  static check(evalCase: EvalCase, record: RunRecord): RunOutcome {
    if (record.timedOut) return new RunErrored('the run passed its time limit and was cancelled')
    const failed = record.turns.find((turn) => turn.result.kind === TurnEndingKind.Failed)
    if (failed) return new RunErrored(CaseChecker.reasonOf(failed))
    const assertions = [
      CaseChecker.checkScripted(record),
      ...VaultCheck.check(evalCase, record),
      ...ToolCallCheck.check(evalCase.expectations.toolCalls, record),
      ...ConversationCheck.check(evalCase.expectations.conversation, record),
      ...[...evalCase.expectations.turns].flatMap(([turn, expected]) =>
        CaseChecker.checkTurn(turn, expected, record.turns[turn - 1]),
      ),
    ]
    if (assertions.every((assertion) => assertion.held)) return new RunPassed(assertions)
    return new RunFailed(assertions)
  }

  private static reasonOf(turn: TurnRecord): string {
    const outcome = turn.result.outcome
    return outcome.hasFailed() ? outcome.message : 'the provider failed'
  }

  // A turn missing from the record never ran, which no check on it can pass.
  private static checkTurn(
    turn: number,
    expected: TurnExpectations,
    record: TurnRecord | undefined,
  ): CheckedAssertion[] {
    if (!record)
      return [
        CheckedAssertion.broken('conversation', 'ran', `turn ${turn} ran`, 'did not run').inTurn(
          turn,
        ),
      ]
    return [
      ...ToolCallCheck.check(expected.toolCalls, record),
      ...ConversationCheck.check(expected.conversation, record),
    ].map((assertion) => assertion.inTurn(turn))
  }

  // A question the case gave no answer for fails the run (FR8).
  private static checkScripted(record: RunRecord): CheckedAssertion {
    const asks = record.unscriptedAsks
    const actual = asks.length === 0 ? 'every question answered' : asks.join('; ')
    return CheckedAssertion.of(
      asks.length === 0,
      'given',
      'answers',
      'a scripted answer for every question',
      actual,
    )
  }
}
