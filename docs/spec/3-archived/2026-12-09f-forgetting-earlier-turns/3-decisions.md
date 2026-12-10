---
created: 2026-12-09
updated: 2026-12-10
---

# Forgetting Earlier Turns: Decisions

## Requirements

Terms used below:

- A turn is one utterance and everything the harness did for it: model calls, tool calls, their results, and the reply.
- Sent whole means a turn goes to the model exactly as stored, every tool result in full.
- Clipped means its calls stay but long results and long arguments are cut short.
- Reduced means only the user's words and the turn's final reply are sent.

### Decisions

### D1: How does an eval case run several utterances? [resolved 2026-12-09]

A case today is one YAML file with a single `when.utterance`, run in a fresh session. A follow-up such as "tell me more about the swim" only means something after an earlier turn, so a case needs a way to say "run these in order in one session".

| Option                                                                     | Cost                                                                        |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `when.utterances`: a list, run live in order; then checks can name a turn  | Each turn costs real model calls; the follow-up reads what this model wrote |
| `given.history`: earlier turns written out in the case, one live utterance | Cheaper; the earlier turns are invented, not what any model produced        |

```yaml
when:
  utterances:
    - What did I find challenging in the last month
    - Tell me more about the swim
then:
  turn 2:
    answer contains: alarm
```

Recommend `when.utterances` run live: a history written by hand tests a conversation no session would have.

Resolved 2026-12-09: when.utterances run live, as recommended.

### D2: How many recent turns are sent in full? [resolved 2026-12-09]

Every turn the user has finished is resent on each new request today. The levels cut that down, but the most recent turns have to stay complete, because a follow-up leans on their detail: "make that heading level two" needs the edit's exact result, "tell me more" needs the grep excerpts.

| Option                                                  | Cost                                                                  |
| ------------------------------------------------------- | --------------------------------------------------------------------- |
| The last finished turn whole, the one before it clipped | Covers a follow-up straight after; a follow-up two turns on sees less |
| The last two finished turns whole                       | Safer two turns on; resends roughly twice as much                     |

Recommend the last one whole and the one before clipped, then let the follow-up cases show whether it is enough.

Resolved 2026-12-09: the last finished turn whole and the one before clipped, as recommended.

### D3: What does an older answer keep, so the user can ask where it came from? [resolved 2026-12-09]

When a question is answered from the vault, answer_from_search carries the answer text and a list of the notes it drew on. Those notes are what the panel shows as sources. Once the turn is reduced, its calls go, so the list goes with them, unless the reduced turn keeps it.

They matter for two follow-ups. "Which notes was that from" needs the list to answer at all. "Tell me more about that", a few turns later, needs it to reopen the right note rather than search again.

| Option                                              | Cost                                                            |
| --------------------------------------------------- | --------------------------------------------------------------- |
| Keep the answer_from_search call with its arguments | Keeps the sources; the answer text is then sent twice           |
| Append the sources to the kept answer as one line   | One copy; adds a line the model never wrote                     |
| Rely on any wikilinks the model wrote in the answer | Nothing added; an answer with no inline links loses its sources |

Recommend appending one line, "Sources: [[a]], [[b]]", to the kept answer.

Resolved 2026-12-09: a sources line appended to the kept answer, as recommended.

### D4: How large must a turn be before it is cut early? [resolved 2026-12-09]

A turn can be huge while still recent: a whole-note write of a long note, or a month's span grep returning 30 excerpts. The cap treats such a turn as one level older, so one big turn does not get resent in full.

Rough sizes from the eval traces: a span grep with 30 excerpts is about 6,000 characters, reading a note 1,000 to 4,000, a question turn as a whole 10,000 to 15,000.

Recommend 20,000 stored characters, about 5,000 tokens: above a typical question turn, below a long whole-note write. Revisit it once the cost spec's numbers are in, and land it last.

Resolved 2026-12-09: 20,000 stored characters, as recommended.

### D5: How does the transcript record what each request left out? [resolved 2026-12-10]

When a user reports that Tyto forgot something, the copied transcript is the evidence. Today it shows the whole stored history, which no longer equals what the model saw.

| Option                                              | Cost                                                   |
| --------------------------------------------------- | ------------------------------------------------------ |
| One line per request saying how each turn was sent  | Short; shows whether the detail was sent, not its text |
| The history as sent, in full, beside the stored one | Exact; roughly doubles a transcript already long       |

The line would read, under each call: "History sent: turn 4 whole, turn 3 clipped, turns 1 and 2 reduced".

Recommend the line.

Resolved 2026-12-10: the history as sent, in full, beside the stored one. The transcript is for debugging, and the exact text the model saw each request is the best evidence of what it forgot.

### D6: How does the harness tell a refusal or a correction from ordinary messages? [resolved 2026-12-09]

Two things in the stored history look like something else. A refusal is stored as an ordinary tool result. When the harness corrects an answer mid-turn, the correction is stored as a user message, which looks like the start of a new turn.

| Option                                     | Cost                                                             |
| ------------------------------------------ | ---------------------------------------------------------------- |
| Mark them when stored: refused, turn start | Two fields in the store and session.json; old sessions lack them |
| Recognise them by their wording            | Nothing stored changes; breaks silently when wording changes     |

Recommend marking them. A session restored from before the change has no marks and is sent whole. 2026-12-09d-counting-what-a-case-costs adds the refusal mark in memory; this spec saves it and adds the turn-start mark.

Resolved 2026-12-09: mark both, as recommended, without breaking existing sessions or older plugin versions. Both marks are optional fields in session.json, as writtenAt was, so SESSION_SNAPSHOT_VERSION stays at 4. An older plugin reading a newer record ignores fields it does not know; a newer plugin reading an older record finds no marks and sends that history whole.

### D7: What does an older turn that ended without a reply keep? [resolved 2026-12-09]

A turn that ran out of steps, got stuck or failed stores no reply. An empty reply ends as failed. Reduced to the user's words and a reply, it has nothing in the second half.

| Option                                        | Cost                                                 |
| --------------------------------------------- | ---------------------------------------------------- |
| The user's words and a line naming the ending | The model knows the request was not done             |
| Nothing: the turn is dropped                  | Cheapest; the model may think the request never came |

Recommend the line, such as "Not done: the turn ran out of steps".

Resolved 2026-12-09: the line naming the ending, as recommended.

### D8: How does a reduced turn know how it ended? [resolved 2026-12-10]

D7 keeps a line naming the ending, such as "Not done: the turn ran out of steps". The stored history does not record the ending. TurnEndingService (Engine) stores a message only for replied, answered and cancelled. Exhausted, stuck and failed, which includes an empty reply, store nothing. The kind lives only in TranscriptRepository (Session), which is not saved, so a restored session loses it.

| Option                                                 | Cost                                                                   |
| ------------------------------------------------------ | ---------------------------------------------------------------------- |
| A third optional mark: the ending, on the turn's start | One more field in session.json; the line names the ending, as D7 chose |
| A generic line, "Not done", for any turn with no reply | Nothing stored; the model cannot tell a failed call from running out   |

Recommend the mark, stored as D6's are: optional, so SESSION_SNAPSHOT_VERSION stays at 4 and a turn without it gets the generic line.

Resolved 2026-12-10: the mark, as recommended. It is an optional field in session.json, beside D6's marks, stored once the ending is known; the design picks which message carries it, so SESSION_SNAPSHOT_VERSION stays at 4. A turn restored without it gets the generic line.

### D9: Is the model told that earlier turns are abridged? [resolved 2026-12-10]

A reduced turn has no tool calls. The model may search again for something it found two turns ago, or assume it never looked. The note context message already tells it to ignore earlier copies of the note.

| Option                                                 | Cost                                                               |
| ------------------------------------------------------ | ------------------------------------------------------------------ |
| Prompt unchanged                                       | The release 3 fixture holds; the model infers from what it sees    |
| A line in the system prompt saying older turns are cut | A behaviour change, judged by the eval run; re-records the fixture |

Recommend the prompt unchanged. Add the line only if a follow-up case fails because the model trusts a gap, and then as its own landing step.

Resolved 2026-12-10: tell the model, in a brief statement of how earlier turns are abridged: the last turn goes whole, the one before is clipped, and older turns keep only the user's words and the reply, so a detail it no longer sees may need looking up again. The statement is a fixed line in every prompt, not added once abridging starts: the clearest for the model, no condition to maintain, and a prompt that never changes mid-session. The release 3 fixture is re-recorded for it. It lands first, on its own, judged by its own eval run, so its tokens are not charged to a level.

### Assumptions

- The follow-up cases pass on the default model today, with the whole history sent. If one does not, it shows a problem with follow-ups that exists already, and is fixed or recorded before any level lands.
- No eval case depends on a detail more than one turn old beyond the answer and its sources. If one does, the level that drops it fails that case, which is what the step-by-step landing is for.

## Design

### Decisions

### D10: Does the history read TurnEndingKind across the model-engine cycle? [resolved 2026-12-10]

Read it across the cycle, as recommended. The user. Closing the cycle is its own spec, [2026-12-10-closing-the-package-cycles](../../2-active/2026-12-10-closing-the-package-cycles/1-index.md), which moves TurnEndingKind and NoteDetails together.

TurnEndingKind names how a turn ended, and lives in the engine package. The abridging code lives in the model package, which the dependency rule says should not read engine; NoteDetails already breaks that rule and is slated to move below both.

Scenario: a contributor reads src/model/history/history-turn.ts and finds an import from engine.

- Read it across the cycle: one more name on the list of types the overview says will move, and this spec changes no package boundary.
- Move it below both now: a fourth package-level change in this spec, touching every importer of TurnEndingKind.

| Option                               | Cost                                                       |
| ------------------------------------ | ---------------------------------------------------------- |
| Read across the cycle, move it later | The open cycle widens by one type until it is closed       |
| Move TurnEndingKind below both, now  | A rename across engine, session and the evals in this spec |

Recommend reading it across the cycle, and moving all three together when the cycle closes.

### D11: How does SessionRepository hold the history? [resolved 2026-12-10]

As turns, each holding its messages and its ending, with chatHistory still returning them flat. The user: the repository should be made of turns, not a message list with marks beside it. On disk it stays a flat message list with optional marks, so an older plugin still reads it (D6).

| Option                                          | Cost                                                     |
| ----------------------------------------------- | -------------------------------------------------------- |
| A message list, with endings in a map beside it | Turn boundaries rediscovered from marks on every request |
| Turns, each with its messages and ending        | SessionRepository's internals and restore change         |

### D12: Does the turn number count a correction? [resolved 2026-12-10]

No. SessionRepository counts turns, so the note context's "This is turn N" and each applied result's "turn N, edit M" stay with the user's utterances. The user brought it into scope once the repository held turns, since counting them is the fix.

### D13: What is the running turn's state called? [resolved 2026-12-10]

CurrentTurnRepository, renamed from TurnRepository, so it reads apart from the stored turns SessionRepository holds. The user. It lands first, as its own commit, and a repo-wide grep for the old name outside the archive returns nothing.

### Assumptions

- Changed in the build, 2026-12-10: dropping a refused call could leave a batch's words as a model message straight before the next batch, two assistant messages in a row, which the API was never shown to accept. A finished turn now keeps its refused calls and cuts each refusal to Refused., so the roles alternate as stored. The user.
- The clip thresholds, 500 characters of a result and 300 of an argument, keep what a follow-up two turns on needs. They are first guesses; the clipping level's eval run judges them, and a failing follow-up case moves them before the level lands.
