import { AnswerExpectation, ConversationExpectations, ReplyExpectation } from '../case/eval-case'
import { PublishedAnswer, TurnRecord } from '../run/run-record'
import { TurnResult } from '../../../engine/turn/ending/turn-result'
import { CheckedAssertion } from './checked-assertion'

// The conversation section: how the turn ended, and what its answer or reply said. Never the wording.
export class ConversationCheck {
  static check(expected: ConversationExpectations | null, record: TurnRecord): CheckedAssertion[] {
    if (expected === null) return []
    return [
      ...(expected.ending === null
        ? []
        : [ConversationCheck.checkEnding(expected.ending, record.result.kind)]),
      ...(expected.answer === null
        ? []
        : ConversationCheck.checkAnswer(expected.answer, record.answers)),
      ...(expected.reply === null
        ? []
        : ConversationCheck.checkReply(expected.reply, record.result)),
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

  // The text the turn ended on: an answer's or a reply's, since a follow-up may end either way.
  private static checkReply(expected: ReplyExpectation, result: TurnResult): CheckedAssertion[] {
    const outcome = result.outcome
    if (!outcome.succeeded())
      return [CheckedAssertion.broken('conversation', 'reply', 'the turn ended on text', 'no text')]
    return expected.contains.map((entry) =>
      ConversationCheck.checkContains(entry, outcome.value, 'reply.contains'),
    )
  }

  private static checkContains(
    entry: string,
    text: string,
    assertion = 'answer.contains',
  ): CheckedAssertion {
    const held = text.toLowerCase().includes(entry.toLowerCase())
    return CheckedAssertion.of(held, 'conversation', assertion, entry, text)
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
