---
created: 2026-12-16
updated: 2026-12-16
---

# Interfaces: Stopping A Search Pattern That Would Freeze Obsidian

The new files sit in src/search/pattern-scan/ (Search, new), beside grep/ and daily-notes/, since both the grep and the tag reader use them.

## New Files, In Build Order

src/search/pattern-scan/scan-messages.ts - declarations only: the wire format both sides of the worker share, as interfaces since a class instance does not survive the structured clone, and the port PatternScan talks through:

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

// One per text, sent as soon as that text is scanned, so each reply also re-arms the time limit.
export interface ScanReply {
  readonly position: number
  readonly spans: readonly MatchSpan[]
}

// The worker's side: its global self in Obsidian, a worker_threads shim in tests.
export interface WorkerScope {
  onmessage: ((event: { data: ScanRequest }) => void) | null
  postMessage(reply: ScanReply): void
}
// The page's side: BlobWorker in Obsidian, and the doubles of 5-unit-tests.md in tests.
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

The body sets scope.onmessage to compile the request's pattern with flags gi, run matchAll over each text in order, and post one ScanReply per text.

src/search/pattern-scan/blob-worker.ts - the production port, since the plugin ships as one main.js with no worker file beside it:

```typescript
export class BlobWorker implements WorkerPort {
  // A Blob of the source, an object URL for it, and a Worker on that URL.
  static create(source: string): BlobWorker {}
  // listen, post and terminate as WorkerPort, over the Worker's message and error events.
}
```

BlobWorker.terminate also revokes the object URL. Revoking it any sooner races the Worker's fetch of its script.

src/search/pattern-scan/pattern-scan.ts - one run of a pattern over a list of texts, holding the port, the timer and the replies so far:

```typescript
export class PatternScan {
  constructor(port: WorkerPort, noteLimitMs: number, request: ScanRequest) {}
  // Terminates the port however it ends.
  run(): Promise<Attempt<SpansByText>> {}
}
```

The refusals of [2-design.md](2-design.md) § What The Model Is Told are its private statics.

src/search/pattern-scan/pattern-scanner.ts - the factory, holding what outlives a scan:

```typescript
export const NOTE_SCAN_LIMIT_MS = 1000

export class PatternScanner {
  constructor(createWorkerFn: CreateWorkerFn, noteLimitMs: number = NOTE_SCAN_LIMIT_MS) {}
  // No texts resolves at once, starting no worker.
  scan(pattern: string, texts: readonly string[]): Promise<Attempt<SpansByText>> {}
}
```

src/search/index.ts gains `export { BlobWorker, PatternScanner } from './pattern-scan'`, through a pattern-scan/index.ts exporting both.
