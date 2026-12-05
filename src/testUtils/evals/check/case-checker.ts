import { TurnEndingKind } from '../../../engine/turn/ending/turn-ending-kind'
import { EvalCase } from '../case/eval-case'
import { RunRecord } from '../run/run-record'
import { CheckedAssertion } from './checked-assertion'
import { ConversationCheck } from './conversation-check'
import { RunErrored, RunFailed, RunOutcome, RunPassed } from './run-outcome'
import { ToolCallCheck } from './tool-call-check'
import { VaultCheck } from './vault-check'

// Judges one run against its case. A provider failure is an error, not the model's failure (FR15).
export class CaseChecker {
  static check(evalCase: EvalCase, record: RunRecord): RunOutcome {
    if (record.timedOut) return new RunErrored('the run passed its time limit and was cancelled')
    if (record.result.kind === TurnEndingKind.Failed)
      return new RunErrored(CaseChecker.reasonOf(record))
    const assertions = [
      CaseChecker.checkScripted(record),
      ...VaultCheck.check(evalCase, record),
      ...ToolCallCheck.check(evalCase.expectations.toolCalls, record),
      ...ConversationCheck.check(evalCase.expectations.conversation, record),
    ]
    if (assertions.every((assertion) => assertion.held)) return new RunPassed(assertions)
    return new RunFailed(assertions)
  }

  private static reasonOf(record: RunRecord): string {
    const outcome = record.result.outcome
    return outcome.hasFailed() ? outcome.message : 'the provider failed'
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
