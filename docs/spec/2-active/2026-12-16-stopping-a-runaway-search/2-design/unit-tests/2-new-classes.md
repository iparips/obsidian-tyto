---
created: 2026-12-16
updated: 2026-12-16
---

# Unit Tests: New Classes

## PatternScan (Search, new)

### run

Tests in src/search/pattern-scan/tests/pattern-scan.test.ts, over ScriptedWorker.

```text
port.listen(reply -> started: arm timer; scanned: store spans at position, re-arm timer, all stored -> finish(success(spans)),
            failure -> finish(failure(workerFailed)))
port.post(request)
timer fires -> finish(failure(stopped))
finish: clear timer, port.terminate(), resolve once
```

```text
the worker has not yet replied started
  does not stop, however long it takes
every text replied
  resolves the spans of each text in the order the texts were sent, whatever order the replies came in
  terminates the worker
each reply inside the limit, though all together run past it
  resolves the spans rather than stopping
no scanned reply within the limit of started or the last one
  refuses, naming the pattern, the limit in seconds, and the shapes that stall
  terminates the worker
  ignores a reply arriving after the refusal
the worker fails
  refuses, saying the search could not run on this device
  terminates the worker
```

## PatternScanner (Search, new)

### scan

Tests in src/search/pattern-scan/tests/pattern-scanner.test.ts.

```text
texts empty -> success([]), creating no worker
otherwise -> new PatternScan(createWorkerFn(MATCH_IN_WORKER_SOURCE), noteLimitMs, request).run()
```

```text
no texts
  resolves no spans, creating no worker
an ordinary pattern, on aThreadScanner(100)
  resolves each text's spans, so the shipped source runs as a worker
a catastrophic pattern, on aThreadScanner(100)
  refuses (\w+\s?)+$ against the Long line text in well under a second
```

## matchInWorker (Search, new)

Tests in src/search/pattern-scan/tests/match-in-worker.test.ts, through InlineWorker.

```text
on message: expression = new RegExp(pattern, 'gi'); post started
  each text, in order: post scanned(position, matchAll spans)
```

```text
posts started before any scanned reply
posts one scanned reply per text, giving its position
gives each match's index and length
matches whatever the case
gives a text with no match an empty list
```

## BlobWorker (Search, new)

Tests in src/search/pattern-scan/tests/blob-worker.test.ts, with Worker and URL stubbed by vi.stubGlobal.

```text
create: url = URL.createObjectURL(new Blob([source])); new Worker(url)
listen: message event -> onReplyFn(event.data); error event -> onFailureFn()
terminate: worker.terminate(); URL.revokeObjectURL(url)
```

```text
create starts a Worker on an object URL of a Blob holding the source
listen hands each message's data to the reply callback
listen calls the failure callback on an error event
post posts the request
terminate terminates the Worker and revokes the object URL
```
