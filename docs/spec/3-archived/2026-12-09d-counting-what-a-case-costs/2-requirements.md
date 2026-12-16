---
created: 2026-12-09
updated: 2026-12-09
---

# Counting What A Case Costs: Requirements

## Motivation

The eval summary says whether each case passed and, across the whole run, how fast the model answered. It says nothing about what a case cost. challenges-last-month passed five of five in the run of 2026-12-08T23-23-00Z, yet one run made 12 model calls and 16 tool calls and sent about 136,000 prompt tokens; another made 6 and 8 and sent 63,000. The pass rate cannot tell them apart.

Refusals are hidden the same way. Counted by hand across the runs to 2026-12-08, a missing applicable_skills was refused 89 times, an open of a note the user had not chosen 32 times, and a repeated lookup 32 times. On zai-glm-5-3-flash a suite met 5 to 34 refusals for a missing applicable_skills; on deepseek-v4-1-flash-1017 at low effort, 0 to 1. Most of those suites still passed.

The next two pieces of work, 2026-12-09e-searching-by-date and 2026-12-09f-forgetting-earlier-turns, both exist to cut what a turn costs. Their success has to be measured against a number recorded before them.

## In Scope

### Each case reports what it spent

- summary.md gains, per case, the median and the highest across its runs of: prompt tokens summed over the run's model calls, completion tokens summed, model calls made, tool calls made, and model time summed (D1).
- Model time is the time around each provider call, so it includes the eval provider's waits between retries, and a retried call counts once. That is the wait a user would see.
- The suite total gains the same sums over every run, beside the stream medians it already shows.
- results.json carries the per-run figures, so two runs can be compared without re-reading the logs.
- A model call that failed, or whose provider gave no usage, has no tokens. How such calls and errored runs count is D4; tokens are never reported as zero where they are unknown.

### Each case reports its refusals

Each refusal is a model call that bought nothing, so the count is part of what a case spent. The kind says which fix would save those calls.

- A tool result in the session history says whether it was a refusal. ToolCallExecutor (Engine) marks it at both places it records one: its own refusals and a refused outcome from the dispatcher (D2).

- Per case, the refusals its runs met, counted by kind: skills (undeclared, not loaded or unknown), a note not chosen, a repeated lookup, an anchor not found or matching several places, and any other refusal (D2). Every call refused with a reason counts, including the answer_from_search and run_command refusals that publish no "Refused" line. The correction ModelService (Engine) appends as a user message is not a tool result and is not counted.
- A run's log names its own counts, so a reader of one failure sees whether the run spent its steps on refusals.

### A cost in money is optional

- Where prices per million prompt tokens and per million completion tokens are configured for the run's model, each case and the run total also report a cost in US dollars (D3). With no price, no cost line appears.

## Out Of Scope

- pass^k, and paired runs comparing two prompt variants. Both are part of idea 4 in the harness review, and neither is needed as a baseline.
- Changing what the panel's transcript shows. It already names prompt and completion tokens per call.
- Saving the refusal mark in session.json. The forgetting spec, 2026-12-09f-forgetting-earlier-turns, needs it stored and adds that; here it lives only in memory, which is all an eval run reads.
- report.html and the console summary. Both can take the same figures later; summary.md and results.json come first.

## Scenarios

### A case names what it spent

- Given a suite run of challenges-last-month, five runs
- When the run finishes
- Then its row in summary.md names the median and highest prompt tokens, completion tokens, model calls, tool calls and model time across the five runs

### Refusals are counted by kind

- Given a case whose runs between them had grep_notes refused twice for a missing applicable_skills, and nothing else refused
- When the suite finishes
- Then the case reports two skill refusals and none of the other kinds

### A failed call leaves the run partial

- Given a run in which one model call failed and carries no usage, beside calls that do
- When the suite finishes
- Then that run's tokens are the sum of the known ones, marked partial, and it still counts in the case's median and highest

### A run with no usage at all reads as unknown

- Given a run whose provider calls carry no token usage
- When the suite finishes
- Then that run's tokens read as unknown, and its calls and model time are still counted

## References

### Task

- src/testUtils/evals/page/summary-markdown.ts - open first: the summary as built today, and describeStreamTimes, the pattern a cost line follows
- src/session/transcript/models/transcript-record.ts - ProviderCall: duration and usage per call, already on every run record
- src/testUtils/evals/run/run-record.ts - what a run records: its calls with results, and its provider calls
- src/testUtils/evals/report/case-tally.ts - where a case's runs are gathered for the summary
- src/model/providers/models/chat-message.ts - toolCallResult, the stored tool result the mark goes on
- src/engine/turn/tool-call-executor.ts - refuse and the refused-outcome branch, the two places a refusal is recorded
- src/testUtils/evals/run/trajectory-reader.ts - pairs each call with its result, and would carry the mark into RecordedToolCall

### Project

- [../../1-ideas/2026-12-09b-idea-harness-review/3-ideas-1-to-5.md](../../1-ideas/2026-12-09b-idea-harness-review/3-ideas-1-to-5.md) - idea 4, where the refusal counts and the per-model spread come from

### Architecture

- [docs/developer/evals/3-how-a-run-works.md](../../../developer/evals/3-how-a-run-works.md) - open when adding to results: what a run records and where the suite writes it
