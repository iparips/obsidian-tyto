import { TurnEndingKind } from '../../../engine/turn/ending/turn-ending-kind'
import { CaseFieldError } from './case-field-error'
import { CaseFields } from './case-fields'
import { AnswerExpectation, ConversationExpectations, ReplyExpectation } from './eval-case'

// Failed is the provider's, which a run reports as an error rather than asserting.
const ENDINGS: readonly string[] = Object.values(TurnEndingKind).filter(
  (kind) => kind !== TurnEndingKind.Failed,
)

// The conversation section: how the turn ended, and what its answer or reply said.
export class ConversationParser {
  static parse(then: CaseFields): ConversationExpectations | null {
    const section = then.readMapping('conversation', ['ending', 'answer', 'reply'])
    if (!section) return null
    return {
      ending: ConversationParser.parseEnding(section),
      answer: ConversationParser.parseAnswer(section),
      reply: ConversationParser.parseReply(section),
    }
  }

  private static parseEnding(section: CaseFields): TurnEndingKind | null {
    const ending = section.readString('ending')
    if (ending === null) return null
    if (!ENDINGS.includes(ending))
      throw new CaseFieldError(section.fieldOf('ending'), `must be one of ${ENDINGS.join(', ')}`)
    return ending as TurnEndingKind
  }

  private static parseAnswer(section: CaseFields): AnswerExpectation | null {
    const answer = section.readMapping('answer', ['contains', 'sources'])
    if (!answer) return null
    return { contains: answer.readStrings('contains'), sources: answer.readStrings('sources') }
  }

  private static parseReply(section: CaseFields): ReplyExpectation | null {
    const reply = section.readMapping('reply', ['contains'])
    if (!reply) return null
    return { contains: reply.readStrings('contains') }
  }
}
