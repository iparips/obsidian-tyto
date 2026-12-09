---
created: 2026-12-09
updated: 2026-12-09
---

# Timing The Model Stream: Rendering

What each figure reads as, and the docs the change makes stale. Each piece is left out where its figure is null, so a step or session that never streamed reads as it does today.

## The Lines

| Where                                    | Reads                                                                                          |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Call line, answer and usage              | Call: 3.4 s, first answer 1.2 s, 147 tok/s, 5,200 prompt and 440 completion tokens. Spend: ... |
| Call line, answer but no usage           | Call: 3.4 s, first answer 1.2 s                                                                |
| Call line, nothing streamed              | Call: 3.4 s, 5,200 prompt and 440 completion tokens, as today                                  |
| No-reply line, cancelled after an answer | no reply recorded: the provider call did not return after 5.0 s, first answer 2.0 s            |
| Model time row                           | 3 calls: 9.1 s total, 2.8 s median, 4.2 s slowest, first answer 1.2 s median, 147 tok/s median |
| summary.md, after the totals line        | Over 54 calls: first answer 2.0 s median, 147 tok/s median.                                    |

TranscriptCallLine.describeWait gives the first two pieces of a Call line, the duration and the first answer. The no-reply line in TranscriptTurnStep.response uses it in place of Seconds.of(providerCall.durationMs), which is how a cancelled step names its first answer: a cancelled step has no Call line, only the no-reply line.

The rate follows describeWait in the Call line, before the tokens. Seconds formats every duration and TokenRate every rate, so the transcript and the summary agree.

## The Medians

StreamMedians.of takes the first answers of the calls that reached one and the rates of the calls that have one, each median taken the way TranscriptMetadata.median takes it: the mean of the middle two of an even count.

The Model time row appends its piece after slowest. summary.md counts every provider call of every run, errored runs included, since an errored run's calls still timed the model. The line is left out where neither median exists, so a run with no streamed call keeps today's summary byte for byte.

## Docs Made Stale

docs/developer/architecture/5-asking-the-model.md, in the diagram, replace the two CALL OUT arrows to the provider:

```text
    Model->>Cancel: signal
    Model->>Provider: complete(messages, schemas, signal, stopwatch)
    Note over Model,Provider: A ReplyStopwatch per call, told as each chunk arrives
    Provider-->>Model: Outcome of ChatTurn
```

Then add a section before Message Order:

```markdown
## Timing A Call

ModelService holds the clock, and the provider sees the chunks. Each call gets a ReplyStopwatch, passed to complete beside the abort signal, which the provider tells as the request goes out and as each chunk arrives, marking whether it carried the answer. Thinking chunks do not count as the answer.

The stopwatch is read whatever complete returned, so a cancelled call keeps the times it reached. A ChatTurn cannot carry them, since a cancel returns none. The step's ProviderCall holds the StreamTiming, and the transcript derives the first answer and the output rate from it.
```

docs/developer/evals/2-running-the-suite.md:29, replace the sentence on summary.md with:

```markdown
`summary.md` holds them as markdown: the totals, the median first answer and output rate across every call in the run, then every broken assertion. The Evals workflow shows it on the run's Summary page.
```
