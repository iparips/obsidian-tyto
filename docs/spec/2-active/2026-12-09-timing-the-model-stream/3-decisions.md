---
created: 2026-12-09
updated: 2026-12-09
---

# Timing The Model Stream: Decisions

## Requirements

### Decisions

### D1: Does every call stream, or only eval runs? [resolved 2026-12-09]

Every call. One code path means the figures in a user's transcript come from the same parsing the evals exercise, and a flag would leave the plugin's path untested by the suite.

| Option           | Cost                                                      |
| ---------------- | --------------------------------------------------------- |
| Every call       | The plugin depends on streaming working on every platform |
| Behind a setting | Two parsers, and the one users run is the less exercised  |

### D2: What counts as the first answer? [resolved 2026-12-09]

The first chunk carrying reply text or a tool call. Thinking chunks do not count, since the user never sees them. This matches the first answer token in the comparison, which Artificial Analysis measures the same way.

### D3: What does the output rate divide by? [resolved 2026-12-09]

The time from the first token, thinking included, to the last chunk. Completion tokens include reasoning tokens, so the interval has to include the thinking too, or a reasoning model's rate would be inflated. This matches Artificial Analysis's output speed.

### D4: Does the eval summary carry the medians? [resolved 2026-12-09]

A line in summary.md, as recommended. The design: nothing in the code argued otherwise, and the run's tallies already hold every RunRecord, so the line costs one field on RunRecord and one method on SummaryMarkdown.

| Option                        | Cost                                                    |
| ----------------------------- | ------------------------------------------------------- |
| A line in summary.md          | One more line per run, computed over every transcript   |
| Read them off the transcripts | Nothing to build, but someone averages 27 files by hand |

### Assumptions

- The stream carries usage on some chunk. Mistral's OpenAPI gives CompletionChunk an optional usage and its docs do not say which chunk has it; the assembler takes the last one seen, so placement does not matter. If no chunk carries it, the output rate is never computed and the step's token counts go missing, which is a regression on today's transcript.
- fetch streams a response body on Obsidian desktop, iOS and Android. If a mobile WebView buffers the body, the call still succeeds but every chunk arrives at once, so the first answer equals the duration and the rate is dropped as a zero interval. The acceptance criteria check this.

## Design

### Decisions

### D5: Where are the times measured, and how do they travel? [resolved 2026-12-09]

A ReplyStopwatch per call, built by ModelService and passed to complete as an optional fourth parameter. The design: the provider sees the chunks but holds no clock, and ModelService holds the clock but sees only the outcome. A cancelled call returns no ChatTurn, so only something ModelService holds can keep the times the requirements say a cancel keeps.

| Option                                            | Cost                                                                                          |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Per-call listener through complete                | ChatProvider gains a parameter; the two eval wrappers must forward it or evals lose the times |
| Provider holds a clock, times ride on ChatTurn    | Interface unchanged, but a cancelled or failed call loses its times                           |
| One listener injected into the provider at wiring | Interface unchanged, but the eval suite shares one provider across concurrent cases           |

The listener is optional, as signal is, so the test fakes calling complete with three arguments stay unchanged.

### Assumptions

- An abort while the body is being read rejects the read with an AbortError, which the existing catch in MistralProvider.request already maps to cancelled. The fetch standard says so and Chromium follows it; if a mobile WebView does not, a cancel waits for the reply to finish. The acceptance criteria's cancel check runs on all three platforms for this reason.
