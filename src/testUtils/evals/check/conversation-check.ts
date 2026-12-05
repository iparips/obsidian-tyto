import { ANSWER_FROM_SEARCH } from '../../../model/providers/models/tool-call'
import { AnswerExpectation, ConversationExpectations } from '../case/eval-case'
import { RecordedToolCall, RunRecord } from '../run/run-record'
import { CheckedAssertion } from './checked-assertion'

// The conversation section: how the turn ended, and what its answer said. Never the wording.
export class ConversationCheck {
  static check(expected: ConversationExpectations | null, record: RunRecord): CheckedAssertion[] {
    if (expected === null) return []
    return [
      ...(expected.ending === null
        ? []
        : [ConversationCheck.checkEnding(expected.ending, record.result.kind)]),
      ...(expected.answer === null
        ? []
        : ConversationCheck.checkAnswer(expected.answer, record.calls)),
    ]
  }

  private static checkEnding(expected: string, actual: string): CheckedAssertion {
    return CheckedAssertion.of(expected === actual, 'conversation', 'ending', expected, actual)
  }

  private static checkAnswer(
    expected: AnswerExpectation,
    calls: readonly RecordedToolCall[],
  ): CheckedAssertion[] {
    const answer = calls.findLast((call) => call.name === ANSWER_FROM_SEARCH)
    if (!answer)
      return [
        CheckedAssertion.broken(
          'conversation',
          'answer',
          'answer_from_search called',
          'no answer_from_search call',
        ),
      ]
    const text = typeof answer.args.answer === 'string' ? answer.args.answer : ''
    const sources = Array.isArray(answer.args.sources) ? answer.args.sources.map(String) : []
    return [
      ...expected.contains.map((entry) => ConversationCheck.checkContains(entry, text)),
      ...expected.sources.map((source) => ConversationCheck.checkSource(source, sources)),
    ]
  }

  private static checkContains(entry: string, text: string): CheckedAssertion {
    const held = text.toLowerCase().includes(entry.toLowerCase())
    return CheckedAssertion.of(held, 'conversation', 'answer.contains', entry, text)
  }

  private static checkSource(source: string, sources: readonly string[]): CheckedAssertion {
    const held = sources.includes(source)
    return CheckedAssertion.of(
      held,
      'conversation',
      'answer.sources',
      source,
      sources.join(', ') || 'no sources',
    )
  }
}
