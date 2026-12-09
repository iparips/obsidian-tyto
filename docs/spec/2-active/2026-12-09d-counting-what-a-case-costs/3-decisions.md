---
created: 2026-12-09
updated: 2026-12-09
---

# Counting What A Case Costs: Decisions

## Requirements

### Decisions

### D1: Median and highest, or the mean? [resolved]

| Option             | Cost                                                              |
|--------------------|-------------------------------------------------------------------|
| Median and highest | Two columns; the highest shows a wandering run the median hides   |
| Mean               | One column; a single wandering run pulls it without showing which |

Recommend median and highest: the 16-call run is the one worth seeing, and a mean blurs it into the rest.

Resolved 2026-12-09: median and highest, as recommended.

### D2: How is a refusal's kind recognised? [resolved]

| Option                                          | Cost                                                        |
|-------------------------------------------------|-------------------------------------------------------------|
| Match the reason text the harness sends         | No engine change; breaks silently when a reason is reworded |
| Record a kind beside each refusal in the engine | Engine change; the count no longer depends on wording       |

Recommend matching text for now, with a unit test per kind pinning the reason it matches, so a reworded reason fails a test rather than miscounting. ToolCallOutcome (Engine) already carries a refusal field for some refusals, but those ToolCallExecutor.refuse (Engine) sends skip it, so it cannot be the source yet.

Resolved 2026-12-09: refusals stay counted by kind, since the kind says which fix would save the wasted calls. Matching text alone cannot find "other": a refusal is stored like any tool result, there are over a dozen other refusal sites, and a refused command stores the command's own description. So a refused tool result is marked in the history by ToolCallExecutor (Engine), and the suite counts every marked result. The four named kinds are then sorted by their reason text, pinned by a unit test each; the rest are other.

### D3: Where does a model's price come from? [resolved]

| Option                          | Cost                                                        |
|---------------------------------|-------------------------------------------------------------|
| A price table in eval-config.ts | One place to update; goes stale when Mistral changes prices |
| An environment variable per run | Nothing to keep current; easy to forget                     |
| No money at all, tokens only    | Nothing goes stale; a reader converts by hand               |

Recommend a table in eval-config.ts for the models the user guide lists, with no cost line for any other model.

Resolved 2026-12-09: a table in eval-config.ts, as recommended.

### D4: How do failed calls and errored runs count? [resolved]

A failed or cancelled call is recorded with no usage, so every errored or timed-out run has at least one call without tokens.

| Option                                                                        | Cost                                                         |
|-------------------------------------------------------------------------------|--------------------------------------------------------------|
| Sum the tokens that are known; mark the run partial where any call lacks them | Every run counts; a partial run's tokens undercount, visibly |
| A run with any call lacking tokens reads unknown                              | Honest; every errored run drops out of the token figures     |
| Leave errored runs out of a case's spend entirely                             | Clean medians; hides what a failing case cost                |

Recommend summing the known tokens and marking the run partial, so medians and highest still include errored runs.

Resolved 2026-12-09: sum the known tokens and mark the run partial, as recommended.

### Assumptions

- Every provider call a run makes is in RunRecord.providerCalls, including those of a run that errored. describeStreamTimes already reads them that way. If an errored run drops some, its totals undercount and the summary should mark it.
- The refusal reason reaches the run record in RecordedToolCall.result, since a refusal is sent to the model as the call's result. If some refusals are recorded elsewhere, D2's text matching misses them.
