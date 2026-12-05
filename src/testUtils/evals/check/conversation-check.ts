import { AnswerExpectation, ConversationExpectations } from '../case/eval-case'
import { PublishedAnswer, RunRecord } from '../run/run-record'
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
        : ConversationCheck.checkAnswer(expected.answer, record.answers)),
    ]
  }

  private static checkEnding(expected: string, actual: string): CheckedAssertion {
    return CheckedAssertion.of(expected === actual, 'conversation', 'ending', expected, actual)
  }

  private static checkAnswer(
    expected: AnswerExpectation,
    answers: readonly PublishedAnswer[],
  ): CheckedAssertion[] {
    // What the panel showed rather than what the model sent: the harness adds a
    // missing .md and refuses a source no tool returned before anything is published.
    const answer = answers.at(-1)
    if (!answer)
      return [
        CheckedAssertion.broken(
          'conversation',
          'answer',
          'answer_from_search called',
          'no answer_from_search call',
        ),
      ]
    return [
      ...expected.contains.map((entry) => ConversationCheck.checkContains(entry, answer.text)),
      ...expected.sources.map((source) => ConversationCheck.checkSource(source, answer.sources)),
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
