import { Attempt, Outcome } from '../../shared/models/outcome'
import { ChatMessage } from './models/chat-message'
import { ChatTurn } from './models/chat-turn'
import { ToolCall } from './models/tool-call'
import { OfferedTools } from './models/offered-tools'
import { ToolChoice, ToolParameters, ToolSchema } from './models/tool-schema'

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

export interface ChatProvider {
  // The signal is optional so a caller with nothing to cancel stays unchanged.
  complete(
    messages: ChatMessage[],
    offered: OfferedTools,
    signal?: AbortSignal,
    listener?: ChatStreamListener,
  ): Promise<Outcome<ChatTurn>>
}

export { ChatMessage, ChatTurn, OfferedTools, ToolCall, ToolChoice, ToolParameters, ToolSchema }
