---
created: 2026-12-05
updated: 2026-12-05
---

# Unit Tests: The Run

## ScriptedAnswerer

### buildAskers

```text
noteChoiceService: NoteChoiceService.of, or singleMatch in auto mode, answering from the next choose_note entry
userQuestionService: UserQuestionService.of, answering from the next ask_user entry
nothing left: record the request as unscripted, answer null or empty
```

```text
choices are answered in the order the case lists them
a decline answers null, which the service reads as none of these
a write_note confirmation consumes a choose_note entry
questions are answered in order
a question with no answer left
  answers empty, so the turn continues as a real unanswered question would
  is listed by getUnscriptedAsks with its text
auto mode resolves a single candidate without consuming an entry
each answer given is recorded on the PanelRecorder as a settled entry
```

## PanelRecorder

```text
the items are one turn, opened on the utterance
each progress line the engine publishes joins the turn's progress entry
the model's answer becomes an answer entry with its sources
a recorded choice or question lands in order with the progress
```

## RetryingChatProvider

### complete

```text
for each delay in RETRY_DELAYS_MS, then once more
  outcome = provider.complete
  return it unless it failed with a 429 or 5xx status
  waitFn(delay)
```

```text
a success returns at once
a 429 then a success returns the success after one wait
a 500 is retried like a 429
a 400 returns at once, since a retry cannot fix the request
retries exhausted relays the last failure
a cancelled outcome returns at once
```

## TrajectoryReader

### read

```text
for each assistant message, for each tool call
  pair it with the tool message whose toolCallId matches
```

```text
calls are listed in history order, across steps
each call carries its arguments and the exact result text
a refused call carries its refusal text
a batch of three calls in one step lists all three
user and text-only assistant messages add nothing
```

## TurnDriver

### drive

```text
app = FakeApp.forCase(sampleVault.getNotesFor(case), case, pinned instant)
engine = new EngineFactory(new PluginScope(app, EvalSettings.build(case)), pinned instant).build(...)
app.workspace on file-open: engine.followActiveNote for markdown paths
result = engine.processUtterance(case.utterance)
app.saveOpenEditors(); return RunRecord from history, transcript, app notes, answerer
```

Driven by a scripted ChatProvider.

```text
a model that edits the target leaves the edit in notesAfter
the record's transcript is Transcript.build over the run's repositories and recorded panel
the transcript's Plugin row is the transcriptVersion the driver was given
a model that calls resolve_date gets the pinned date back
the date message the provider receives names the pinned date
search tools are offered, since the settings enable search
the settings carry EVAL_SKILLS_PATH, so the prompt lists the sample vault's lists and journal skills
run_command is offered in every case, listing daily-notes and any declared command
a model that opens a note retargets the session, as the plugin does
turnSteps counts the model calls
two drives of one case start from the same vault
```

## CaseRunner

### runCase

```text
for runs times, in sequence: record = driver.drive; outcome = CaseChecker.check
return CaseTally.of(case, outcomes, records)
```

```text
drives the case the number of times it states
runs do not overlap
the tally holds every outcome in order
```
