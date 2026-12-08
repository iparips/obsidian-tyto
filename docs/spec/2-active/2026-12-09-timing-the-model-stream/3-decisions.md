---
created: 2026-12-09
updated: 2026-12-09
---

# Timing The Model Stream: Decisions

## Requirements

### Decisions

### D4: Does the eval summary carry the medians? [open]

The figures are what the comparison's low row needs, and summary.md is where a run's results are read.

| Option                        | Cost                                                    |
| ----------------------------- | ------------------------------------------------------- |
| A line in summary.md          | One more line per run, computed over every transcript   |
| Read them off the transcripts | Nothing to build, but someone averages 27 files by hand |

Recommended: a line in summary.md. The build proceeds either way, since the transcripts carry the figures regardless.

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

### Assumptions

- The Mistral API streams through server-sent events, with the reply's usage in the last chunk. If usage does not arrive in the stream, the output rate cannot be computed and the step's token counts go missing too, which is a regression on today's transcript.
- Mistral sends each tool call whole in one delta, not split across chunks as OpenAI does. If it splits them, the assembler must concatenate argument fragments by index, which is more parsing but no change in scope.
- fetch streams a response body on Obsidian desktop, iOS and Android. If a mobile WebView buffers the body, the call still succeeds but every chunk arrives at once, so the times are wrong rather than the turn broken. The acceptance criteria check this.
