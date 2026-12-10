import { ChatMessage } from '../providers/models/chat-message'
import { ToolCall } from '../providers/models/tool-call'
import { TurnEndingKind } from './turn-ending-kind'
import { AbridgedText, CLIPPED_ARGUMENT_LENGTH, CLIPPED_RESULT_LENGTH } from './abridged-text'

const REFUSED = 'Refused.'

const ENDINGS_WITH_REPLY: readonly TurnEndingKind[] = [
  TurnEndingKind.Replied,
  TurnEndingKind.Answered,
  TurnEndingKind.Cancelled,
  TurnEndingKind.Exhausted,
]

// One turn as stored: the user's utterance and everything the harness did for
// it. Here rather than in session, since both the store and what a request
// sends read it.
export class HistoryTurn {
  private constructor(
    // The utterance first.
    readonly messages: readonly ChatMessage[],
    // Null while the turn runs, and for one saved before it ended.
    readonly ending: TurnEndingKind | null,
  ) {}

  static of(messages: readonly ChatMessage[], ending: TurnEndingKind | null): HistoryTurn {
    return new HistoryTurn(messages, ending)
  }

  withMessage(message: ChatMessage): HistoryTurn {
    return new HistoryTurn([...this.messages, message], this.ending)
  }

  withEnding(ending: TurnEndingKind): HistoryTurn {
    return new HistoryTurn(this.messages, ending)
  }

  // The refused call stays and its refusal is cut to one word, so no call goes
  // unanswered and the roles alternate as stored. The reason mattered only that turn.
  withRefusalsShortened(): HistoryTurn {
    if (!this.messages.some((message) => message.isRefusal())) return this
    const messages = this.messages.map((message) =>
      message.isRefusal() ? ChatMessage.toolCallRefusal(message.toolCallId, REFUSED) : message,
    )
    return new HistoryTurn(messages, this.ending)
  }

  // Long results cut short and long string arguments replaced by their length.
  // Lists, such as an answer's sources, are kept: the applied result already
  // names where an edit landed.
  withLongContentClipped(): HistoryTurn {
    return new HistoryTurn(
      this.messages.map((message) => HistoryTurn.clip(message)),
      this.ending,
    )
  }

  private static clip(message: ChatMessage): ChatMessage {
    if (message.isToolResult() && message.content.length > CLIPPED_RESULT_LENGTH)
      return ChatMessage.toolCallResult(
        message.toolCallId,
        AbridgedText.clipResult(message.content),
      )
    if (!message.toolCalls.some((call) => HistoryTurn.hasLongArgument(call))) return message
    return ChatMessage.modelToolCalls(
      message.toolCalls.map((call) => HistoryTurn.withArgumentsDescribed(call)),
      message.content,
    )
  }

  private static hasLongArgument(call: ToolCall): boolean {
    return Object.values(call.args).some(HistoryTurn.isLongString)
  }

  private static withArgumentsDescribed(call: ToolCall): ToolCall {
    const args = Object.fromEntries(
      Object.entries(call.args).map(([name, value]) => [
        name,
        HistoryTurn.isLongString(value) ? AbridgedText.describeArgument(value) : value,
      ]),
    )
    return new ToolCall(call.id, call.name, args)
  }

  private static isLongString(value: unknown): value is string {
    return typeof value === 'string' && value.length > CLIPPED_ARGUMENT_LENGTH
  }

  // The user's words and the turn's last reply, which TurnEndingService
  // appended for the endings that store one. An answer keeps its sources (D3);
  // a turn with no reply keeps a line naming how it ended (D7, D8).
  withOnlyUtteranceAndReply(): HistoryTurn {
    const last = this.messages.at(-1)
    const reply =
      last && this.endsOnReply(last)
        ? this.withSources(last)
        : ChatMessage.model(AbridgedText.buildEndingLine(this.ending))
    return new HistoryTurn([this.messages[0], reply], this.ending)
  }

  private endsOnReply(last: ChatMessage): boolean {
    const storesReply = this.ending !== null && ENDINGS_WITH_REPLY.includes(this.ending)
    return storesReply && last.apiRole() === 'assistant' && !last.hasToolCalls()
  }

  // From the last answer_from_search the harness accepted, since a refused one published nothing.
  private withSources(reply: ChatMessage): ChatMessage {
    if (this.ending !== TurnEndingKind.Answered) return reply
    const refusedIds = this.messages
      .filter((message) => message.isRefusal())
      .map((message) => message.toolCallId)
    const answer = this.messages
      .flatMap((message) => message.toolCalls)
      .filter((call) => call.isAnswerFromSearch() && !refusedIds.includes(call.id))
      .at(-1)
    const sources = answer?.stringsArgument('sources') ?? []
    if (sources.length === 0) return reply
    return ChatMessage.model(`${reply.content}\n\n${AbridgedText.buildSourcesLine(sources)}`)
  }

  // Characters as stored: every message's text and every call's arguments as JSON.
  getStoredSize(): number {
    return this.messages.reduce((sum, message) => sum + HistoryTurn.getSizeOf(message), 0)
  }

  private static getSizeOf(message: ChatMessage): number {
    const args = message.toolCalls.map((call) => JSON.stringify(call.args).length)
    return args.reduce((sum, length) => sum + length, message.content.length)
  }
}
