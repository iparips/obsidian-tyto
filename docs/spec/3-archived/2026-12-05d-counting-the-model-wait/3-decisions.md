---
created: 2026-12-05
updated: 2026-12-05
---

# Counting The Model Wait: Decisions

## Requirements

### Decisions

### D1: Where does the count show? [resolved 2026-12-05]

On the pending line, after the word: `Thinking… 12 s`. Ilya, taking the recommendation: it is already where the panel names the wait.

| Option                     | Cost                                                              |
| -------------------------- | ----------------------------------------------------------------- |
| On the pending line        | Shares a line that also shows while tools run, so its text varies |
| On the open progress entry | The entry is collapsed by default, so the count is hidden there   |
| Beside the budget          | Reads as part of the spend, which is a different quantity         |

### D2: Does the count cover one call or the whole turn? [resolved 2026-12-05]

One call, restarting from zero for the next. Ilya, taking the recommendation: a stall is one call that does not come back.

| Option           | Cost                                                                |
| ---------------- | ------------------------------------------------------------------- |
| The current call | Resets mid-turn, so a long turn never shows its total               |
| The whole turn   | A stuck call is indistinguishable from a turn with many quick steps |

### D3: When does the count appear? [resolved 2026-12-05]

From 3 s. Ilya, taking the recommendation: most calls return sooner, and a count that flashes and vanishes is noise.

| Option   | Cost                                                  |
| -------- | ----------------------------------------------------- |
| From 3 s | The first seconds of a slow call look like a fast one |
| From 0 s | Flickers on every quick call                          |

### D4: Does the transcription wait get the same count? [resolved 2026-12-05]

Counted, as `Transcribing… 4 s`, by the same rules. Ilya, taking the recommendation: it is the same kind of wait on the same kind of provider.

| Option      | Cost                                                                    |
| ----------- | ----------------------------------------------------------------------- |
| Counted too | A second place the count starts, in useRecording rather than the engine |
| Not counted | A stalled transcription still reads as Transcribing only                |

### Assumptions

- A one-second interval timer runs while Obsidian is foregrounded on desktop and mobile. If mobile throttles it, the count jumps rather than ticks, which still says how long the call has run.
- The count is computed from the start time each tick, not incremented. If it were incremented, a throttled timer would undercount the wait.
- A restored session has no call in flight. If a restore can land mid-call, the panel shows no count until the next call starts.

## Design

### Decisions

### D5: Where does the clock live? [resolved 2026-12-05]

In the view, in a hook keyed on which wait is running. Closed in design: the reducer stays free of time, and the engine's clock is performance.now(), which the view cannot compare with its own.

| Option                                | Cost                                                              |
| ------------------------------------- | ----------------------------------------------------------------- |
| A view hook keyed on the running wait | The key has to change for each call, so the panel counts calls    |
| A start time held in PanelState       | Every action that sets the time carries a timestamp from the view |
| The engine publishes elapsed seconds  | A report every second through every layer, for a display concern  |

### D6: How does the panel learn a call started and ended? [resolved 2026-12-05]

ModelService publishes both through TurnProgressPublisher, onto one SessionListeners channel carrying whether a call is in flight. Closed in design: askModel already brackets the call for the transcript, and a call and the record that must follow it stay in one method.

| Option                           | Cost                                                           |
| -------------------------------- | -------------------------------------------------------------- |
| ModelService publishes           | ModelService gains the publisher as a constructor parameter    |
| ConversationTurnRunner publishes | The start and end sit apart from the clock that times the call |
