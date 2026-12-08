import {
  ApiContentChunk,
  ApiStreamChunk,
  ApiToolCall,
  ApiToolCallDelta,
  ApiUsage,
  MistralMapper,
} from './mistral-mapper'
import { ChatTurn } from './types'

// Accumulates a stream's deltas into the message a non-streamed body carries
// whole, so MistralMapper reads both alike.
export class MistralReplyAssembler {
  private content: ApiContentChunk[] = []
  private toolCalls: ApiToolCall[] = []
  private usage: ApiUsage | undefined

  addChunk(chunk: ApiStreamChunk): void {
    const delta = chunk.choices?.[0]?.delta
    this.content.push(...MistralReplyAssembler.toContentChunks(delta?.content))
    delta?.tool_calls?.forEach((call) => this.addToolCall(call))
    // The last usage any chunk carried, so its placement in the stream does not matter.
    this.usage = chunk.usage ?? this.usage
  }

  buildChatTurn(): ChatTurn {
    const turn = MistralMapper.toChatTurn({ content: this.content, tool_calls: this.toolCalls })
    return turn.withUsage(MistralMapper.toTokenUsage(this.usage))
  }

  // A fragment carrying a new id starts a call; one without continues the latest.
  private addToolCall(delta: ApiToolCallDelta): void {
    const latest = this.toolCalls.at(-1)
    const args = MistralReplyAssembler.getArguments(delta)
    if (latest === undefined || MistralReplyAssembler.startsNewCall(delta, latest)) {
      this.toolCalls.push({
        id: delta.id ?? '',
        function: { name: delta.function?.name ?? '', arguments: args },
      })
      return
    }
    latest.function.arguments += args
  }

  private static startsNewCall(delta: ApiToolCallDelta, latest: ApiToolCall): boolean {
    return delta.id !== undefined && delta.id !== latest.id
  }

  // An object argument is stringified, so MistralMapper parses it as it would a string one.
  private static getArguments(delta: ApiToolCallDelta): string {
    const raw = delta.function?.arguments
    return typeof raw === 'object' ? JSON.stringify(raw) : (raw ?? '')
  }

  private static toContentChunks(
    content: string | ApiContentChunk[] | null | undefined,
  ): ApiContentChunk[] {
    if (typeof content === 'string') return [{ type: 'text', text: content }]
    return content ?? []
  }
}
