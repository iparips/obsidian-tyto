---
created: 2026-12-10
updated: 2026-12-10
---

# Docs The Change Makes Stale

Each lands in the commit that makes it true, per [../7-tasks.md](../7-tasks.md).

## docs/developer/architecture/5-asking-the-model.md

In What Reaches One Ask, the SessionRepository row becomes:

```text
| SessionRepository          | Session | The chat history as turns, each with its ending |
```

In the sequence diagram, replace `Model->>Session: chatHistory` with:

```text
    Model->>Session: sessionHistory
    Model->>Abridger: abridge(SessionHistory)
    Abridger-->>Model: AbridgedHistory
    Note over Model,Abridger: Earlier turns abridged by how far back they are, the current turn whole
```

with the participant `participant Abridger as HistoryAbridger [Model History]` after Session. In Message Order, "also keeps the release 3 fixture unchanged" becomes "also keeps the fixture's prompt unchanged". A new section follows Message Order:

```markdown
## What Earlier Turns Send

The stored history is whole; what a request sends is HistoryAbridger's projection of it. The current turn and the last finished turn go whole, the turn before is clipped, and older turns keep the user's words and the reply, with an answer's sources or a line naming how the turn ended. A finished turn past 20,000 characters is treated as one level older. A refusal is cut to Refused. once its turn ends.

SessionRepository holds the history as turns: startTurn opens one on the utterance, so a correction appended mid-turn stays inside its turn. Messages restored from a record saved before turns were marked sit ahead of the first turn and go whole.

It cuts only between turns, so every step of a turn sends the same earlier turns and the provider can cache the prefix. The transcript records that prefix once per turn, and its step ranges keep indexing the stored history.

The system prompt says all this in a fixed statement, EarlierTurnsSection, so a model missing a detail looks it up again rather than concluding it never looked.
```

## docs/developer/architecture/7-the-panel.md

The SessionSnapshotFactory block in Where The Two Meet becomes:

```text
SessionSnapshotFactory.of(sessions, entries):
  targetPath from the repository
  messages   from the repository's turns, flattened through StoredMessages.ofHistory,
             each turn's first message marking the start and the ending
  entries    from the panel, with the restored line dropped
```

and the paragraph after it gains a sentence: "The marks are optional fields, so a record an older plugin wrote restores with none, and its history is sent whole."

Restoring rebuilds the turns from those marks through StoredMessages.toHistory. In the sequence diagram, `Engine->>Messages: user message` becomes `Engine->>Messages: startTurn`.

## The Rename (D13)

docs/developer/architecture/4-the-turn.md and 5-asking-the-model.md, and docs/spec/1-upcoming/2026-12-09b-harness-review/4-ideas-6-to-10.md, name TurnRepository. Each becomes CurrentTurnRepository in the rename commit, with the diagram alias TurnRepo becoming CurrentTurn. The alias landed in commit 1, missed by commit 0.

## docs/developer/architecture/1-overview.md

The model and engine bullet under The Dependency Rule becomes:

```markdown
- Model and engine. Engine calls into model, while model reads NoteDetails
  and TurnEndingKind back out of engine. Both are what a prompt or the
  history sent with it is made of, so they move below both packages, in
  2026-12-10-closing-the-model-engine-cycle.
```

The Packages table's model row becomes "Talking to the model: prompt assembly, the history a request sends, and API access", and the diagram's Model node reads "Responsibility: owns prompt assembly, the history a request sends, and API access".

## CLAUDE.md

Under Prompt Changes Are Behaviour Changes, "must produce the release 3 prompt byte for byte" becomes "must produce the fixture's prompt byte for byte". After the fixture path, add: "The fixture began as release 3's prompt and gained the earlier-turns statement in 2026-12-09f-forgetting-earlier-turns."

## docs/developer/evals/3-how-a-run-works.md

The opening sentence becomes "A run is one utterance, or several in one session, sent through the shipped engine to the real model, over a fresh copy of the sample vault." Step 4 becomes:

```markdown
4. It sends each of the case's utterances to EditEngine.processUtterance (Engine) in turn, in the one session, stopping after a turn that failed or timed out. Every model call goes to Mistral through the provider wrappers below.
```

Step 6 opens "When each turn ends, the driver records that turn's tool calls", and step 7 adds "Checks under turn N read that turn alone; vault checks read the vault after the last."

## docs/developer/evals/2-running-the-suite.md and 6-investigating-a-failure.md

In each, "the utterance" in the run log's list of contents becomes "the utterances, numbered where there are several".

## docs/developer/evals/5-writing-a-case.md

In Shape, the example's when becomes `utterances:` with the utterance as its one entry. A new section before The Rationale:

````markdown
## Several Turns

A follow-up only means something after the turn before it, so when.utterances can list several, run in order in one session. It is a list even for one utterance. With several, checks on a turn go under turn N; vault checks stay at the top and hold after the last turn.

```yaml
when:
  utterances:
    - What did I find challenging in the last month
    - Tell me more about the swim
then:
  turn 2:
    conversation:
      reply:
        contains: evening
```

- Every turn runs live, so a later turn reads what this model wrote, not a history written by hand.
- A top-level tool_calls or conversation is refused in such a case. Name the turn.
- reply.contains reads the text the turn ended on, whether a reply or an answer. answer reads only an answer_from_search.
````
