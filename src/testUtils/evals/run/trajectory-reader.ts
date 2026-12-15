import { ChatMessage } from '../../../model/providers/models/chat-message'
import { RecordedToolCall } from './run-record'

// What the model did, read off the history the engine wrote: each call paired
// with the result it read back, refusals included.
export class TrajectoryReader {
  static read(history: readonly ChatMessage[]): RecordedToolCall[] {
    const results = new Map(
      history
        .filter((message) => message.isToolResult())
        .map((message) => [message.toolCallId, message]),
    )
    return history
      .flatMap((message) => message.toolCalls)
      .map((call) => ({
        name: call.name,
        args: call.args,
        result: results.get(call.id)?.content ?? '',
        refused: results.get(call.id)?.isRefusal() ?? false,
      }))
  }
}
