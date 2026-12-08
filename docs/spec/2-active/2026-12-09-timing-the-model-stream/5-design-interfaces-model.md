---
created: 2026-12-09
updated: 2026-12-09
---

# Timing The Model Stream: New Interfaces In Model

In build order. Method bodies and private helpers are the builder's; [unit-tests/1-index.md](unit-tests/1-index.md) holds the pseudocode. Engine, session and the eval suite follow in [5-design-interfaces-callers.md](5-design-interfaces-callers.md).

src/model/providers/models/stream-timing.ts (new): when a streamed reply's chunks arrived, in ms from the request being sent. A union, read by a switch on kind.

```typescript
export type StreamTiming = NoChunkArrived | NoAnswerArrived | AnswerArrived

export class NoChunkArrived {
  readonly kind = 'noChunk'
}

// Chunks arrived but none carried text or a tool call: thinking, then a cancel.
export class NoAnswerArrived {
  readonly kind = 'noAnswer'
  constructor(
    readonly firstTokenMs: number,
    readonly lastChunkMs: number,
  ) {}
}

export class AnswerArrived {
  readonly kind = 'answer'
  constructor(
    readonly firstTokenMs: number,
    readonly firstAnswerMs: number,
    readonly lastChunkMs: number,
  ) {}
}
```

src/model/providers/types.ts, two additions and one changed signature. The listener is appended after signal, optional for the reason signal is.

```typescript
export type StreamChunkKind = 'answer' | 'other'

// Told as a streamed reply arrives, so a caller holding a clock can time it.
export interface ChatStreamListener {
  markRequestSent(): void
  markChunkArrived(kind: StreamChunkKind): void
}

export interface ChatProvider {
  complete(
    messages: ChatMessage[],
    tools: ToolSchema[],
    signal?: AbortSignal,
    listener?: ChatStreamListener,
  ): Promise<Outcome<ChatTurn>>
}
```

src/model/providers/mistral-mapper.ts, the stream's wire format and one method added to MistralMapper.

```typescript
export interface ApiToolCallDelta {
  id?: string
  function?: { name?: string; arguments?: string | Record<string, unknown> }
}

export interface ApiStreamChunk {
  choices?: { delta?: { content?: string | ApiContentChunk[] | null; tool_calls?: ApiToolCallDelta[] | null } }[]
  usage?: ApiUsage
}

static getChunkKind(chunk: ApiStreamChunk): StreamChunkKind
```

src/model/providers/server-sent-events.ts (new): the data of each event, until data: [DONE] or the body ends.

```typescript
export class ServerSentEvents {
  static readData(body: ReadableStream<Uint8Array>): AsyncGenerator<string>
}
```

src/model/providers/mistral-reply-assembler.ts (new): accumulates a stream's deltas into the reply a non-streamed body carries whole. Built per call inside MistralProvider.

```typescript
export class MistralReplyAssembler {
  addChunk(chunk: ApiStreamChunk): void
  // The last usage any chunk carried, so its placement in the stream does not matter.
  buildChatTurn(): ChatTurn
}
```

src/model/providers/mistral-provider.ts: complete takes the listener and passes it to a private stream reader. request gains a fourth parameter, defaulted so transcribe is unchanged.

```typescript
async complete(messages, tools, signal?, listener?: ChatStreamListener): Promise<Outcome<ChatTurn>>

private async request(step, path, init, readFn: (response: Response) => Promise<unknown> = (response) => response.json()): Promise<Outcome<unknown>>
```

The payload gains stream: true. complete calls listener?.markRequestSent() on the line before request, after the payload is serialised, so request stays free of the listener.
