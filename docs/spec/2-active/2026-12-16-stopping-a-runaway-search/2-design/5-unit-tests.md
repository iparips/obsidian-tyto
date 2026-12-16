---
created: 2026-12-16
updated: 2026-12-16
---

# Unit Tests: Stopping A Search Pattern That Would Freeze Obsidian

The suite runs under happy-dom, which has no Worker, so the scan runs through test doubles. Each is a WorkerPort (Search) in src/testUtils/search/:

- InlineWorker - runs matchInWorker in-process, replying synchronously inside post. aPatternScanner() builds on it, so every existing grep and tag test runs the real PatternScan and the real worker body.
- ThreadWorker - a node:worker_threads Worker on MATCH_IN_WORKER_SOURCE, behind a shim building a WorkerScope from parentPort. aThreadScanner(noteLimitMs) builds on it, to stop a real catastrophic pattern.
- ScriptedWorker - records what was posted, and replies or fails when a test says, for PatternScan's timer under vi.useFakeTimers.

pattern-scanners.ts holds aPatternScanner, aThreadScanner, and aScannerFailingFrom(scanNumber), whose scans before that number run inline and whose later ones fail.

## PatternScan

### run

Tests in src/search/pattern-scan/tests/pattern-scan.test.ts, over ScriptedWorker.

```text
port.listen(reply -> store spans at reply.position; re-arm timer; all stored -> finish(success(spans)),
            failure -> finish(failure(workerFailed)))
arm timer(noteLimitMs -> finish(failure(stopped)))
port.post(request)
finish: clear timer, port.terminate(), resolve once
```

```text
every text replied
  resolves the spans of each text in the order the texts were sent, whatever order the replies came in
  terminates the worker
each reply inside the limit, though all together run past it
  resolves the spans rather than stopping
no reply within the limit
  refuses, naming the pattern and the limit in seconds, and the shapes that stall
  terminates the worker
  ignores a reply arriving after the refusal
the worker fails
  refuses, saying the search could not run on this device
  terminates the worker
```

## PatternScanner

### scan

Tests in src/search/pattern-scan/tests/pattern-scanner.test.ts.

```text
no texts
  resolves no spans, starting no worker
an ordinary pattern in a real worker thread
  resolves each text's spans, so the shipped source runs as a worker
a catastrophic pattern in a real worker thread, limit 100 ms
  refuses (\w+\s?)+$ against the Long line text in well under a second
```

## matchInWorker

Tests in src/search/pattern-scan/tests/match-in-worker.test.ts, through InlineWorker.

```text
posts one reply per text, giving its position
gives each match's index and length
matches whatever the case
gives a text with no match an empty list
```

## BlobWorker

Tests in src/search/pattern-scan/tests/blob-worker.test.ts, with Worker and URL stubbed by vi.stubGlobal.

```text
create starts a Worker on an object URL of a Blob holding the source
listen hands each message's data to the reply callback
listen calls the failure callback on an error event
post posts the request
terminate terminates the Worker and revokes the object URL
```

## NoteExcerpt.countMatchesOutside

Tests in src/search/grep/tests/note-excerpt.test.ts: today's cases, built from MatchSpan values rather than RegExpMatchArray.

## NoteGrep.find

Tests in src/search/grep/tests/note-grep.test.ts: today's cases run unchanged on aPatternScanner. New:

```text
a pattern that stalls on one note, on aThreadScanner(100)
  refuses with the scan's message, naming the pattern
an invalid pattern
  refuses as today, starting no worker
```

## TagReader.findTagsMatching

Tests in src/search/tests/tag-reader.test.ts: today's cases, awaited and read through the Success. New:

```text
a tag matched only with its # prefixed
  is kept, as today
(a+)+b against a tag of thirty a's, on aThreadScanner(100)
  refuses with the scan's message
```

## SearchToolsService.grep

Tests in src/engine/tools/tests/harness-tools-grep.test.ts, the harness taking a scanner part.

```text
the grep's scan is stopped
  refuses the call with the scan's message
the grep succeeds and the tag scan fails, on aScannerFailingFrom(2)
  refuses the call with the scan's message
  records none of the grep's paths as found, so an open of one is refused
```
