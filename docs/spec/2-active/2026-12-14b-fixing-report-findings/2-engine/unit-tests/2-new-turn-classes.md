---
created: 2026-12-14
updated: 2026-12-14
---

# Unit Tests: The New Turn Classes

Each gets a test file named for the class, in the tests folder beside it per E10: src/engine/tests, or src/engine/tools/tests for the two classes in tools. The engine-level tests that reach the same branches through EditEngine stay where they are: they test the turn, these test the class.

## TurnOpener

### open

```text
resolution = targetNoteResolver.resolve()
if resolution failed: return failure('apply', resolution.reason)
skills = skillRepository.listSkills()
format = searchEnabled and reader ? reader.read() : null
return success(new CurrentTurnRepository(resolution, skills, pathsReturnedByVault, skillsRead, turnNumber, format))
```

```text
the session names a path no editor can show
  fails at the apply step with the resolver's reason
the session names a markdown note
  opens a turn targeting that note
the session is unbound
  opens a turn with no target and the vault-wide instructions
search is off
  reads no daily-note format
search is on with a reader
  opens the turn with the format the reader returned
two turns opened by one opener
  shares the paths the vault returned between them
```

## ModelRequestFactory

### build

```text
details = target ? writer.getDetails(target, repo.wasWrittenThroughEditor(target.path)) : null
return new ModelRequest(details, repo.skills(), repo.agentMdChain(), chatHistory,
  harness.allowedCommands(), harness.hasSearchEnabled(), repo.turnNumber, harness.today(), budget)
```

```text
the turn is unbound
  builds a request with no note details
the turn targets a note it wrote through the editor
  reads the details with the editor flush allowed
```

### getToolSchemas

```text
return harness.getToolCallSchemas(repo.definesSkills())
```

```text
the vault defines skills
  offers the guarded schemas carrying applicable_skills
```

## ModelCaller

### call

```text
publisher.publishModelCallStarted()
started = now(); stopwatch = new ReplyStopwatch(now)
answer = provider.complete(messages, tools, signal, stopwatch, toolChoice)
duration = now() - started
transcript.recordCallEnded(duration, answer.succeeded ? usage : null, stopwatch.getTiming())
publisher.publishModelCallEnded(duration)
return answer
```

```text
the provider answers
  publishes the start, then the end with the duration between two clock readings
  records the call ended with the answer's usage
  passes the signal and the tool choice to the provider
the provider fails
  records the call ended with no usage
```

## SilentTurnProgressPublisher

```text
every event
  is accepted without effect
```

One test calling each of the ten methods, which is what clears turn-progress-publisher.ts's untested-function finding.

## UtteranceQueue.enqueue

No test file exists for it today; utterance-queue.test.ts is new, for the untested catch at line 17. EditEngine's tests cover the queue's ordering, so this one covers only the rejection:

```text
the first utterance's run rejects
  rejects that utterance's promise
  still runs the utterance queued behind it
```
