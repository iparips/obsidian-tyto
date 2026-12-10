---
created: 2026-12-09
updated: 2026-12-10
---

# Forgetting Earlier Turns: Requirements

## Motivation

Every request a session sends carries the whole session before it. ToolCallExecutor (Engine) stores each call with its full arguments, each result and each refusal in SessionRepository (Session), and ModelService (Engine) sends all of it. A question answered three turns ago is still resent with every grep result it read; a write_note three turns ago is resent with the whole note it wrote.

On a phone that is latency, on a cheap model it is attention, and it grows with every utterance. Old results are stale by Tyto's own rule, since the note context message tells the model to ignore earlier copies, but they are still paid for.

Forgetting is also how a follow-up breaks. "Tell me more about the swim" needs the last answer; "which notes was that from" needs its sources; "actually make that heading level two" needs the last edit. Nothing in the eval suite checks any of them today, because every case is one utterance. So the cases come first, and each cut to the history lands only when they still pass.

The cost of one question is a different problem, inside one turn, and 2026-12-09e-searching-by-date took it. This spec is measured against the per-case spend from 2026-12-09d-counting-what-a-case-costs.

## In Scope

### An eval case can span several turns

- A case can give a list of utterances, run in order in one session, with scripted answers available to any of them (D1).
- Its checks can name a turn: what that turn's answer or reply contains, how it ended, and which tools it called or did not call. Vault checks hold after the last turn. A reply needs its own check, since the existing answer check reads only an answer_from_search.
- The YAML in D1 is illustrative. The design picks the syntax, fitting the conversation parser's existing shape.
- A single-utterance case keeps its checks at the top of then. when.utterances is the only spelling, a list even of one, so the existing cases move to it (changed in the build, 2026-12-10).

### Follow-up cases

These two, added before any history changes and passing on the default model as Tyto is today:

- Three turns after "What did I find challenging in the last month", so that it is reduced, "Which notes was that from" names a note the first answer cited.
- After an edit adding a heading, "actually make that heading level two" changes that heading.

Two more were dropped in the build, 2026-12-10: "tell me more about the swim" and "add a reminder about that to this week's plan". Each follows up straight after the turn it needs, which every level sends whole, so neither tests a level; the questions they open on stay as single-utterance cases.

### What each request sends, by level

- Add a projection from the stored history to what a request sends. The stored history, session.json and the panel's transcript stay whole.
- A turn starts at the user's utterance. A correction ModelService (Engine) appends mid-turn as a user message does not start one, so the projection needs the stored history to mark where turns start (D6).
- Levels, by how many turns back a message is (D2):
  - The current turn and the last finished turn go whole.
  - The turn before that keeps its calls and results, with long tool results clipped and long call arguments, such as write_note content, replaced by their length. The applied result already names where an edit landed.
  - Older turns keep the user's words and the turn's final reply. An answer from search keeps its sources (D3). A turn that ended exhausted, stuck or failed has no reply, and keeps a line saying how it ended (D7). An empty reply already ends as failed. The stored history marks each turn's ending once it is known, and a turn restored without the mark gets a generic "Not done" line (D8).
- History stored before the first turn-start mark is sent whole; turns from that mark on are projected. A session last saved by an older plugin has lost its marks, so it is sent whole (D6).
- A refused call and its refusal are dropped once their turn has ended, at every level. The stored history marks which results were refusals (D6). A batch message left with no calls and no words is dropped whole.
- A finished turn whose stored size passes a cap is treated as one level older (D4). The current turn always goes whole.
- Every call that is sent keeps a result, clipped or not, so no call id goes unanswered.
- The projection cuts only between turns, never within one, so a turn's requests share their prefix.
- The system prompt carries a brief, fixed statement of how earlier turns are abridged, so the model looks a missing detail up again rather than assuming it never looked (D9). The release 3 fixture is re-recorded for it.

### Landing it deliberately

- The D9 statement lands first, on its own, so its tokens are not charged to a level.
- Each level lands on its own: dropping refusals first, then clipping the turn before last, then reducing older turns, then the size cap. Each is followed by an eval run of the whole suite and the follow-up cases before the next.
- The transcript's step ranges keep indexing the stored history, not the projection, since ModelService passes the history's length to TranscriptRepository.recordCall (Session).
- The transcript records, per request, the history as sent in full, beside the stored one, so a report of a forgotten detail can be traced (D5).

### Turn numbering and the current turn's state

- SessionRepository.currentTurnNumber (Session) counts turns, not user messages, so a correction ModelService (Engine) appends mid-turn no longer counts as one. The note context's "This is turn N" and each applied result's "turn N, edit M" follow it (D12).
- TurnRepository (Engine) is renamed CurrentTurnRepository, so it reads apart from the stored turns SessionRepository now holds. The rename lands first, on its own (D13).

## Out Of Scope

- Summarising earlier turns with a model call. If the levels leave a cost worth cutting, that is its own spec.
- Clipping within a turn. The model needs its own results to answer.
- Dropping or rewriting anything stored. The store gains the markers D6 and D8 settle, and keeps every message. The design picks where the ending mark sits, since a turn's ending is known only after its messages are stored.

## Scenarios

### A follow-up sees the last answer

- Given a session whose last turn answered "the early swim" from two notes
- When the user says "tell me more about the swim"
- Then the request carries the last turn whole, with its grep results

### An old question keeps its answer and sources

- Given a session in which a question was answered three turns ago
- When the next request is sent
- Then it carries that question and its answer with its sources
- And none of that turn's grep results

### An old refusal is not resent

- Given a finished turn in which grep_notes was refused for a missing applicable_skills
- When the next turn's first request is sent
- Then neither the refused call nor its refusal is in it

### An old whole-note write is not resent

- Given a write_note three turns ago
- When the next request is sent
- Then that turn's call does not carry the note's content

### What is stored is unchanged

- Given a session several turns long
- When it is saved and restored
- Then the restored history is the whole history, not the projection

## References

### Task

- src/engine/turn/tool-call-executor.ts - open first: what each call stores in the history, refusals included
- src/model/prompt/model-request-parts.ts - where the history meets the system prompt, date, budget and note on each request; the projection sits beside it
- src/engine/turn/model-service.ts - where the history is read and sent, where a correction is appended, and the length the transcript indexes by
- src/engine/turn-ending-service.ts - which endings store a closing message: replied, answered and cancelled only
- src/session/session-repository.ts - the stored history, which stays whole
- src/testUtils/evals/case/eval-case.ts and src/testUtils/evals/run/turn-driver.ts - the single utterance a case runs today

### Project

- [../../3-archived/2026-12-09e-searching-by-date/1-index.md](../../3-archived/2026-12-09e-searching-by-date/1-index.md) - the work before this, which cut the cost inside a question's turn
- [../../1-upcoming/2026-12-09b-harness-review/3-ideas-1-to-5.md](../../1-upcoming/2026-12-09b-harness-review/3-ideas-1-to-5.md) - idea 1, with where each level comes from in Pi, OpenCode and Vault Operator

### Architecture

- [docs/developer/architecture/5-asking-the-model.md](../../../developer/architecture/5-asking-the-model.md) - open when placing the projection: what one model call is made of, and the order of its messages
