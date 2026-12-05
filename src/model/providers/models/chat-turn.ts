import { ToolCall } from '../types'
import { TokenUsage } from './token-usage'

// One model response: a batch of tool calls to apply, the text that ends the
// utterance, or both at once. Built through the two factories, so the payload
// and the kind cannot disagree.
export class ChatTurn {
  private constructor(
    private readonly kind: 'toolCalls' | 'text',
    readonly calls: ToolCall[],
    readonly content: string,
    // Null where the response carried none, so a step never renders an invented zero.
    readonly usage: TokenUsage | null = null,
  ) {}

  // The content defaults to empty, so a caller naming calls alone keeps the
  // meaning it had before a reply could carry both.
  static ofToolCalls(calls: ToolCall[], content = ''): ChatTurn {
    return new ChatTurn('toolCalls', calls, content)
  }

  static ofText(content: string): ChatTurn {
    return new ChatTurn('text', [], content)
  }

  withUsage(usage: TokenUsage | null): ChatTurn {
    return new ChatTurn(this.kind, this.calls, this.content, usage)
  }

  isToolCalls(): boolean {
    return this.kind === 'toolCalls'
  }

  isText(): boolean {
    return this.kind === 'text'
  }
}
