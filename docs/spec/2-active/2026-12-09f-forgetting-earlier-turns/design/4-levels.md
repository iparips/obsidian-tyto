---
created: 2026-12-10
updated: 2026-12-10
---

# The Levels

HistoryAbridger (Model History, new) turns SessionRepository's turns into what one request sends. It cuts only between turns, so every request of a turn sends the same earlier turns and shares their prefix.

Turns back counts finished turns from the current one: the last finished turn is one back.

| Part of the history | Level     | Sent                                                                                      |
| ------------------- | --------- | ----------------------------------------------------------------------------------------- |
| The unmarked prefix | as stored | Every message, refusals included                                                          |
| The current turn    | whole     | Every message, refusals included                                                          |
| One back            | whole     | Every message, each refusal cut to Refused.                                               |
| Two back            | clipped   | As one back, with long results clipped and long string arguments replaced by their length |
| Three or more back  | reduced   | The utterance, then the reply or a line naming the ending                                 |

A finished turn whose stored size passes 20,000 characters is treated as one level older (D4). Stored size is every message's content plus every call's arguments as JSON, measured before refusals are cut.

### Cutting refusals

- A refused call stays, and its refusal's text becomes Refused. Every call keeps its answer and the roles alternate as stored.
- The reason mattered only within the turn that was refused.

### Clipping

- A tool result over 500 characters keeps its first 500, then a line: [clipped: 5,412 more characters].
- A string argument over 300 characters becomes [2,345 characters, not resent]. Lists such as answer_from_search's sources are kept. The applied result already names where an edit landed.

### Reducing

- The turn keeps its utterance and one model message after it.
- Replied, answered and cancelled keep the turn's last message, which TurnEndingService appended. An answered turn appends "Sources: [[a]], [[b]]" to it, from the last answer_from_search call not refused, each path without .md (D3).
- Exhausted, stuck and failed keep a line naming the ending (D7). A turn with no ending, or whose last message is not a model reply, keeps "Not done." (D8).

| Ending    | Line                                               |
| --------- | -------------------------------------------------- |
| Exhausted | Not done: the turn ran out of steps.               |
| Stuck     | Not done: the turn was refused the same way twice. |
| Failed    | Not done: the turn failed before it replied.       |
| None      | Not done.                                          |
