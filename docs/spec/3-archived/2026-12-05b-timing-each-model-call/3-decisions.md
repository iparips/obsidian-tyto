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

| Option                                 | Cost                                                                  |
| -------------------------------------- | --------------------------------------------------------------------- |
| Timed, rendered on the utterance entry | A path from the view hook to the transcript that does not exist today |
| Not timed                              | "Slow" may be the transcription, and the transcript cannot say so     |

#### D2: Does the step carry token usage? [resolved 2026-12-05]

Duration and tokens, on one line. Ilya: a duration alone cannot separate a slow API from a large request.

Mistral's chat response carries usage: prompt, completion and total tokens. Latency rises with both.

| Option                          | Cost                                                                             |
| ------------------------------- | -------------------------------------------------------------------------------- |
| Duration and tokens on one line | ChatTurn (Model Providers) gains a usage field the engine does not otherwise use |
| Duration only                   | A slow step is ambiguous between the provider and the prompt size                |

The note context and history are re-sent every step, so prompt size grows through a turn. That is the likeliest innocent explanation of a slow call.

#### D3: What does the metadata summary carry? [resolved 2026-12-05]

Count, total, median and slowest. Ilya, taking the recommendation: the median says whether calls are generally slow; the slowest says whether one call is.

| Option                        | Cost                                                 |
| ----------------------------- | ---------------------------------------------------- |
| Count, total, median, slowest | One row, four numbers                                |
| Count and total only          | One outlier hides in the total                       |
| No summary; per-step only     | A reader adds up twenty steps to answer one question |

### Assumptions

- The wall-clock time of the fetch is close enough to the API's latency. If the device's network is the bottleneck, the numbers blame Mistral for it, and a reader comparing transcripts across networks sees the difference.
- performance.now() is available on desktop and mobile Obsidian. If mobile lacks it, Date.now() serves at millisecond resolution, which is finer than the one decimal rendered.
- Mistral's chat completion response includes a usage object for every model this plugin offers. If one omits it, the step renders the duration alone rather than inventing zeros.
- The transcription response carries no token usage worth rendering. If voxtral returns audio seconds or tokens, the design decides whether the utterance entry shows them; the duration is required either way.
- A copied transcript is not compared byte for byte by any test or eval. If one is, durations make it nondeterministic, and that test needs a fixed clock.

## Design

### Decisions

#### D4: Which side of the provider boundary holds the clock? [resolved 2026-12-05]

ModelService (Engine Turn). The design: the provider cannot return a duration on a failed or cancelled call, since Failure and Cancelled (Shared) carry no value, and ModelService already owns the open step.

| Option                                 | Cost                                                                     |
| -------------------------------------- | ------------------------------------------------------------------------ |
| ModelService brackets complete         | Request mapping and JSON parsing fall inside the clock, a few ms at most |
| MistralProvider brackets the fetch     | A duration on Failure and Cancelled, which every package reads           |
| A timing decorator around ChatProvider | Needs the open step to report to, which only ModelService knows          |

Usage still comes from the provider, on ChatTurn, which is D2's cost.

#### D5: Which line does the duration share? [resolved 2026-12-05]

The response block's opening line, renamed Call, with Spend after it on the same line. On a failed or cancelled step it ends the no-reply line instead. The design: Spend is absent on an uncharged step, so no single existing line is present on every step.

| Option                                | Cost                                                                  |
| ------------------------------------- | --------------------------------------------------------------------- |
| Call line carrying Spend, or no-reply | A text-reply or stuck step gains one line, at most twice per turn     |
| The Request block's budget line       | The duration of the reply reads under what was sent                   |
| A line of its own on every step       | Breaks the per-step budget of 2026-09-18d-a-transcript-that-diagnoses |

#### D6: How does the transcription duration reach the transcript? [resolved 2026-12-05]

useRecording reads an injectable clock either side of ports.transcribe and puts the duration on the PanelAction it dispatches. The reducer copies it onto the entry. The design: the duration travels with the entry it describes, so no lookup can pair it with the wrong turn.

| Option                                 | Cost                                                                                     |
| -------------------------------------- | ---------------------------------------------------------------------------------------- |
| On the panel entry, from the hook      | The entry is persisted, so a restored utterance keeps its time where its steps do not    |
| On TranscriptRepository, keyed by turn | A failed, retried, blank or typed utterance can each pair the duration with a wrong turn |
| Timed in the wiring's transcribe port  | The port returns a new shape, and every panel test mocking transcribe changes            |

#### D7: Where does a failed transcription's duration render? [resolved 2026-12-05]

On the error entry, as a second line. The design: a failed call produces no utterance entry, and the requirements time failed calls too.

#### D8: Does the utterance entry show transcription usage? [resolved 2026-12-05]

No, the duration only. The design: the requirements ask for the duration, and audio seconds say how long the user spoke rather than how long Mistral took.

#### D9: What is the median of an even count? [resolved 2026-12-05]

The mean of the middle two. The design: the conventional definition, and the one a reader checking by hand computes.

### Assumptions

- Aborting the fetch makes complete return Cancelled at once. MistralProvider.request catches the AbortError and returns, so a cancelled step's duration is the time to the click. If the abort lagged, the duration would include the lag, which is still time the user waited.
- Mistral names the counts usage.prompt_tokens and usage.completion_tokens on every model the plugin offers. If a model names them otherwise, toTokenUsage returns null and the step names its duration alone.
- SessionSnapshot (Session Models) stores entries as plain JSON, so an optional transcriptionMs round-trips with no version bump. A record written before the change has none and renders as today. If the store validated entry fields, the field would need adding to that check.
