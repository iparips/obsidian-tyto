import { Attempt, Outcome } from '../../shared/models/outcome'
import { ChatMessage } from './models/chat-message'
import { ChatTurn } from './models/chat-turn'
import { ToolCall } from './models/tool-call'
import { OfferedTools } from './models/offered-tools'

export interface TranscriptionProvider {
  // No signal, so an Attempt: a cancel discards the recording before it is sent.
  transcribe(audio: Blob, mimeType: string): Promise<Attempt<string>>
}

export type StreamChunkKind = 'answer' | 'other'

// Told as a streamed reply arrives, so a caller holding a clock can time it.
export interface ChatStreamListener {
  markRequestSent(): void
  markChunkArrived(kind: StreamChunkKind): void
}

// What a request lets the model do with the tools it lists.
export type ToolChoice = 'auto' | 'none'

export interface ChatProvider {
  // The signal is optional so a caller with nothing to cancel stays unchanged.
  complete(
    messages: ChatMessage[],
    offered: OfferedTools,
    signal?: AbortSignal,
    listener?: ChatStreamListener,
  ): Promise<Outcome<ChatTurn>>
}

export { ChatMessage, ChatTurn, OfferedTools, ToolCall }

export interface ToolSchema {
  name: string
  description: string
  parameters: ToolParameters
}

// The JSON schema one tool takes. Named rather than Record<string, unknown>
// because the catalogue adds a property and a required name to it, which a bag
// of unknowns cannot express.
export interface ToolParameters {
  type: string
  properties: Record<string, unknown>
  required: string[]
}
