---
created: 2026-12-16
updated: 2026-12-16
---

# Interfaces: Stopping A Search Pattern That Would Freeze Obsidian

The new files sit in src/search/pattern-scan/ (Search, new), beside grep/ and daily-notes/, since both the grep and the tag reader use them.

## New Files, In Build Order

src/search/pattern-scan/scan-messages.ts - declarations only: the wire format both sides of the worker share, as interfaces since a class instance does not survive the structured clone, and the port PatternScan (Search, new) talks through:

```typescript
export interface MatchSpan {
  readonly index: number
  readonly length: number
}
// One entry per text, in the order the texts were sent.
export type SpansByText = readonly (readonly MatchSpan[])[]

export interface ScanRequest {
  readonly pattern: string
  readonly texts: readonly string[]
}

// Started arrives once the worker holds the texts and has compiled the pattern, so start-up
// and the copy are never timed. Scanned arrives per text, and each re-arms the time limit.
export type ScanReply =
  | { readonly kind: 'started' }
  | { readonly kind: 'scanned'; readonly position: number; readonly spans: readonly MatchSpan[] }

// The worker's side: its global self in Obsidian, a worker_threads shim in tests.
// A listener method rather than an onmessage property, which lint forbids assigning.
export interface WorkerScope {
  addEventListener(type: 'message', onMessage: (event: { data: ScanRequest }) => void): void
  postMessage(reply: ScanReply): void
}
// The page's side: BlobWorker in Obsidian, and the doubles of unit-tests/1-index.md in tests.
export interface WorkerPort {
  listen(onReplyFn: (reply: ScanReply) => void, onFailureFn: () => void): void
  post(request: ScanRequest): void
  terminate(): void
}

export type CreateWorkerFn = (source: string) => WorkerPort
```

src/search/pattern-scan/match-in-worker.ts - the worker's program. A const arrow rather than a static method, since its source text is what ships and a method's text is not an expression:

```typescript
// Runs inside the worker from its own source text, so it may reference nothing outside its body.
export const matchInWorker = (scope: WorkerScope): void => {}

export const MATCH_IN_WORKER_SOURCE = `(${matchInWorker.toString()})(self)`
```

The body adds a message listener to scope that compiles the request's pattern with flags gi, posts started, then runs matchAll over each text in order and posts one scanned reply per text.

src/search/pattern-scan/blob-worker.ts - the production port, since the plugin ships as one main.js with no worker file beside it:

```typescript
export class BlobWorker implements WorkerPort {
  // A Blob of the source, an object URL for it, and a Worker on that URL.
  static create(source: string): BlobWorker {}
  // listen, post and terminate as WorkerPort, over the Worker's message and error events.
}
```

BlobWorker.terminate (Search, new) also revokes the object URL. Revoking it any sooner races the Worker's fetch of its script.

src/search/pattern-scan/pattern-scan.ts - one run of a pattern over a list of texts, holding the port, the timer and the replies so far:

```typescript
export class PatternScan {
  constructor(port: WorkerPort, noteLimitMs: number, request: ScanRequest) {}
  // Terminates the port however it ends.
  run(): Promise<Attempt<SpansByText>> {}
}
```

The refusals of [4-changed-members.md](4-changed-members.md) § What The Model Is Told are its private statics.

src/search/pattern-scan/pattern-scanner.ts - the factory, holding what outlives a scan:

```typescript
export const NOTE_SCAN_LIMIT_MS = 1000

export class PatternScanner {
  constructor(createWorkerFn: CreateWorkerFn, noteLimitMs: number = NOTE_SCAN_LIMIT_MS) {}
  // No texts resolves at once, starting no worker.
  scan(pattern: string, texts: readonly string[]): Promise<Attempt<SpansByText>> {}
}
```

src/search/pattern-scan/index.ts exports BlobWorker and PatternScanner (Search, new), and src/search/index.ts re-exports both for the wiring.
