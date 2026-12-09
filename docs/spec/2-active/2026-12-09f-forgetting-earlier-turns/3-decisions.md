---
created: 2026-12-09
updated: 2026-12-09
---

# Forgetting Earlier Turns: Decisions

## Requirements

Terms used below:

- A turn is one utterance and everything the harness did for it: model calls, tool calls, their results, and the reply.
- Sent whole means a turn goes to the model exactly as stored, every tool result in full.
- Clipped means its calls stay but long results and long arguments are cut short.
- Reduced means only the user's words and the turn's final reply are sent.

### Decisions

### D1: How does an eval case run several utterances? [resolved]

A case today is one YAML file with a single `when.utterance`, run in a fresh session. A follow-up such as "tell me more about the swim" only means something after an earlier turn, so a case needs a way to say "run these in order in one session".

| Option                                                                     | Cost                                                                        |
|----------------------------------------------------------------------------|-----------------------------------------------------------------------------|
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

### D2: How many recent turns are sent in full? [resolved]

Every turn the user has finished is resent on each new request today. The levels cut that down, but the most recent turns have to stay complete, because a follow-up leans on their detail: "make that heading level two" needs the edit's exact result, "tell me more" needs the grep excerpts.

| Option                                                  | Cost                                                                  |
|---------------------------------------------------------|-----------------------------------------------------------------------|
| The last finished turn whole, the one before it clipped | Covers a follow-up straight after; a follow-up two turns on sees less |
| The last two finished turns whole                       | Safer two turns on; resends roughly twice as much                     |

Recommend the last one whole and the one before clipped, then let the follow-up cases show whether it is enough.

Resolved 2026-12-09: the last finished turn whole and the one before clipped, as recommended.

### D3: What does an older answer keep, so the user can ask where it came from? [resolved]

When a question is answered from the vault, answer_from_search carries the answer text and a list of the notes it drew on. Those notes are what the panel shows as sources. Once the turn is reduced, its calls go, so the list goes with them, unless the reduced turn keeps it.

They matter for two follow-ups. "Which notes was that from" needs the list to answer at all. "Tell me more about that", a few turns later, needs it to reopen the right note rather than search again.

| Option                                              | Cost                                                            |
|-----------------------------------------------------|-----------------------------------------------------------------|
| Keep the answer_from_search call with its arguments | Keeps the sources; the answer text is then sent twice           |
| Append the sources to the kept answer as one line   | One copy; adds a line the model never wrote                     |
| Rely on any wikilinks the model wrote in the answer | Nothing added; an answer with no inline links loses its sources |

Recommend appending one line, "Sources: [[a]], [[b]]", to the kept answer.

Resolved 2026-12-09: a sources line appended to the kept answer, as recommended.

### D4: How large must a turn be before it is cut early? [resolved]

A turn can be huge while still recent: a whole-note write of a long note, or a month's span grep returning 30 excerpts. The cap treats such a turn as one level older, so one big turn does not get resent in full.

Rough sizes from the eval traces: a span grep with 30 excerpts is about 6,000 characters, reading a note 1,000 to 4,000, a question turn as a whole 10,000 to 15,000.

Recommend 20,000 stored characters, about 5,000 tokens: above a typical question turn, below a long whole-note write. Revisit it once the cost spec's numbers are in, and land it last.

Resolved 2026-12-09: 20,000 stored characters, as recommended.

### D5: How does the transcript record what each request left out? [open]

When a user reports that Tyto forgot something, the copied transcript is the evidence. Today it shows the whole stored history, which no longer equals what the model saw.

| Option                                              | Cost                                                   |
|-----------------------------------------------------|--------------------------------------------------------|
| One line per request saying how each turn was sent  | Short; shows whether the detail was sent, not its text |
| The history as sent, in full, beside the stored one | Exact; roughly doubles a transcript already long       |

The line would read, under each call: "History sent: turn 4 whole, turn 3 clipped, turns 1 and 2 reduced".

Recommend the line.

### D6: How does the harness tell a refusal or a correction from ordinary messages? [resolved]

Two things in the stored history look like something else. A refusal is stored as an ordinary tool result. When the harness corrects an answer mid-turn, the correction is stored as a user message, which looks like the start of a new turn.

| Option                                     | Cost                                                             |
|--------------------------------------------|------------------------------------------------------------------|
| Mark them when stored: refused, turn start | Two fields in the store and session.json; old sessions lack them |
| Recognise them by their wording            | Nothing stored changes; breaks silently when wording changes     |

Recommend marking them. A session restored from before the change has no marks and is sent whole. 2026-12-09d-counting-what-a-case-costs adds the refusal mark in memory; this spec saves it and adds the turn-start mark.

Resolved 2026-12-09: mark both, as recommended, without breaking existing sessions or older plugin versions. Both marks are optional fields in session.json, as writtenAt was, so SESSION_SNAPSHOT_VERSION stays at 4. An older plugin reading a newer record ignores fields it does not know; a newer plugin reading an older record finds no marks and sends that history whole.

### D7: What does an older turn that ended without a reply keep? [resolved]

A turn that ran out of steps, got stuck, failed or came back empty stores no reply. Reduced to the user's words and a reply, it has nothing in the second half.

| Option                                        | Cost                                                 |
|-----------------------------------------------|------------------------------------------------------|
| The user's words and a line naming the ending | The model knows the request was not done             |
| Nothing: the turn is dropped                  | Cheapest; the model may think the request never came |

Recommend the line, such as "Not done: the turn ran out of steps".

Resolved 2026-12-09: the line naming the ending, as recommended.

### Assumptions

- Mistral accepts a tool result whose content is a short stub in place of the original, as long as every call id has one. If it rejects a reduced turn, older turns drop their calls and results together rather than stubbing them.
- The follow-up cases pass on the default model today, with the whole history sent. If one does not, it shows a problem with follow-ups that exists already, and is fixed or recorded before any level lands.
- No eval case depends on a detail more than one turn old beyond the answer and its sources. If one does, the level that drops it fails that case, which is what the step-by-step landing is for.
