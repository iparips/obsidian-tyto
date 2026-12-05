---
created: 2026-12-05
updated: 2026-12-05
---

# Timing Each Model Call: Decisions

## Requirements

### Decisions

#### D1: Is the transcription call timed? [resolved 2026-12-05]

Timed, rendered on the utterance entry. Ilya: the wait starts at the end of speech, so the transcription call is part of what is being measured.

The voxtral call runs from the panel's recording hook, before any turn exists, so no turn step can hold it. It is half of what the user waits for between speaking and seeing an edit.

| Option                                 | Cost                                                                                   |
| -------------------------------------- | -------------------------------------------------------------------------------------- |
| Timed, rendered on the utterance entry | A path from the view hook to the transcript that does not exist today                  |
| Not timed                              | "Slow" may be the transcription, and the transcript cannot say so                      |

#### D2: Does the step carry token usage? [resolved 2026-12-05]

Duration and tokens, on one line. Ilya: a duration alone cannot separate a slow API from a large request.

Mistral's chat response carries usage: prompt, completion and total tokens. Latency rises with both.

| Option                           | Cost                                                                         |
| -------------------------------- | ---------------------------------------------------------------------------- |
| Duration and tokens on one line  | ChatTurn (Model Providers) gains a usage field the engine does not otherwise use |
| Duration only                    | A slow step is ambiguous between the provider and the prompt size            |

The note context and history are re-sent every step, so prompt size grows through a turn. That is the likeliest innocent explanation of a slow call.

#### D3: What does the metadata summary carry? [resolved 2026-12-05]

Count, total, median and slowest. Ilya, taking the recommendation: the median says whether calls are generally slow; the slowest says whether one call is.

| Option                                | Cost                                                   |
| ------------------------------------- | ------------------------------------------------------ |
| Count, total, median, slowest         | One row, four numbers                                  |
| Count and total only                  | One outlier hides in the total                         |
| No summary; per-step only             | A reader adds up twenty steps to answer one question   |

### Assumptions

- The wall-clock time of the fetch is close enough to the API's latency. If the device's network is the bottleneck, the numbers blame Mistral for it, and a reader comparing transcripts across networks sees the difference.
- performance.now() is available on desktop and mobile Obsidian. If mobile lacks it, Date.now() serves at millisecond resolution, which is finer than the one decimal rendered.
- Mistral's chat completion response includes a usage object for every model this plugin offers. If one omits it, the step renders the duration alone rather than inventing zeros.
- The transcription response carries no token usage worth rendering. If voxtral returns audio seconds or tokens, the design decides whether the utterance entry shows them; the duration is required either way.
- A copied transcript is not compared byte for byte by any test or eval. If one is, durations make it nondeterministic, and that test needs a fixed clock.
