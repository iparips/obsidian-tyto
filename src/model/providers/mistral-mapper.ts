import { TokenUsage } from './models/token-usage'
import { ChatMessage, ChatTurn, StreamChunkKind, ToolCall, ToolSchema } from './types'

export interface ApiToolCall {
  id: string
  function: { name: string; arguments: string }
}

// The API answers content as a string or as a list of chunks, and which one it
// sends for the same request varies. Only a text chunk carries the reply: a
// reference names a source, and a thinking chunk is reasoning the user never
// asked for. The list is open, so an unrecognised type contributes nothing
// rather than breaking the reply.
export interface ApiContentChunk {
  type?: string
  text?: string
}

export interface ApiMessage {
  content?: string | ApiContentChunk[] | null
  tool_calls?: ApiToolCall[] | null
}

export interface ApiUsage {
  prompt_tokens?: number
  completion_tokens?: number
}

// A streamed call may arrive whole or in fragments, and only the first fragment
// is sure to carry the id.
export interface ApiToolCallDelta {
  id?: string
  function?: { name?: string; arguments?: string | Record<string, unknown> }
}

export interface ApiStreamChunk {
  choices?: {
    delta?: { content?: string | ApiContentChunk[] | null; tool_calls?: ApiToolCallDelta[] | null }
  }[]
  usage?: ApiUsage
}

export class MistralMapper {
  static toApiMessage(message: ChatMessage): Record<string, unknown> {
    // The content travels with the calls rather than being hardcoded empty, so
    // the model reads its own last reply in full on the next step.
    if (message.hasToolCalls())
      return {
        role: 'assistant',
        content: message.content,
        tool_calls: message.toolCalls.map(MistralMapper.toApiToolCall),
      }
    if (message.isToolResult())
      return { role: 'tool', tool_call_id: message.toolCallId, content: message.content }
    return { role: message.apiRole(), content: message.content }
  }

  static toApiTool(tool: ToolSchema): Record<string, unknown> {
    return {
      type: 'function',
      function: { name: tool.name, description: tool.description, parameters: tool.parameters },
    }
  }

  static toChatTurn(message: ApiMessage): ChatTurn {
    if (message.tool_calls?.length)
      return ChatTurn.ofToolCalls(
        message.tool_calls.map(MistralMapper.toToolCall),
        MistralMapper.contentOf(message),
      )
    return ChatTurn.ofText(MistralMapper.contentOf(message))
  }

  // Null unless both counts are numbers: half a usage would render as a fact.
  static toTokenUsage(usage: ApiUsage | undefined): TokenUsage | null {
    if (typeof usage?.prompt_tokens !== 'number' || typeof usage.completion_tokens !== 'number')
      return null
    return new TokenUsage(usage.prompt_tokens, usage.completion_tokens)
  }

  // An answer is text or a tool call. Thinking is not, since the user never sees it.
  static getChunkKind(chunk: ApiStreamChunk): StreamChunkKind {
    const delta = chunk.choices?.[0]?.delta
    const carriesAnswer =
      Boolean(delta?.tool_calls?.length) ||
      MistralMapper.contentOf({ content: delta?.content }) !== ''
    return carriesAnswer ? 'answer' : 'other'
  }

  static fileNameFor(mimeType: string): string {
    const extension = mimeType.split(';')[0].split('/')[1] ?? 'webm'
    return `utterance.${extension}`
  }

  private static contentOf(message: ApiMessage): string {
    if (typeof message.content === 'string') return message.content
    if (!Array.isArray(message.content)) return ''
    return message.content.map(MistralMapper.textOf).join('')
  }

  // Joined with nothing between: the chunks are one reply split up, not a list
  // of separate ones, so a separator would insert whitespace mid-sentence.
  private static textOf(chunk: ApiContentChunk): string {
    return chunk.type === 'text' ? (chunk.text ?? '') : ''
  }

  private static toApiToolCall(call: ToolCall): ApiToolCall {
    return { id: call.id, function: { name: call.name, arguments: JSON.stringify(call.args) } }
  }

  private static toToolCall(call: ApiToolCall): ToolCall {
    const args = MistralMapper.parseArgs(call.function.arguments)
    return new ToolCall(call.id, call.function.name, args ?? {}, args === null)
  }

  // Anything but an object is null, so the call is refused as unreadable rather
  // than run. A blank string is a tool called with no arguments.
  private static parseArgs(raw: string): Record<string, unknown> | null {
    if (raw.trim() === '') return {}
    try {
      const parsed: unknown = JSON.parse(raw)
      return MistralMapper.isArgumentsObject(parsed) ? parsed : null
    } catch {
      return null
    }
  }

  private static isArgumentsObject(parsed: unknown): parsed is Record<string, unknown> {
    return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)
  }
}
