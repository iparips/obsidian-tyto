---
created: 2026-12-09
updated: 2026-12-09
---

# Forgetting Earlier Turns: Requirements

## Motivation

Every request a session sends carries the whole session before it. ToolCallExecutor (Engine) stores each call with its full arguments, each result and each refusal in SessionRepository (Session), and ModelService (Engine) sends all of it. A question answered three turns ago is still resent with every grep result it read; a write_note three turns ago is resent with the whole note it wrote.

On a phone that is latency, on a cheap model it is attention, and it grows with every utterance. Old results are stale by Tyto's own rule, since the note context message tells the model to ignore earlier copies, but they are still paid for.

Forgetting is also how a follow-up breaks. "Tell me more about the swim" needs the last answer; "which notes was that from" needs its sources; "actually make that heading level two" needs the last edit. Nothing in the eval suite checks any of them today, because every case is one utterance. So the cases come first, and each cut to the history lands only when they still pass.

The cost of one question is a different problem, inside one turn, and 2026-12-09e-searching-by-date takes it. This spec follows it, measured against the per-case spend from 2026-12-09d-counting-what-a-case-costs.

## In Scope

### An eval case can span several turns

- A case can give a list of utterances, run in order in one session, with scripted answers available to any of them (D1).
- Its checks can name a turn: what that turn's answer contains and how it ended. Vault checks hold after the last turn.
- The single-utterance form keeps working unchanged, so no existing case is edited.

### Follow-up cases

At least these, added before any history changes and passing on the default model as Tyto is today:

- After "What did I find challenging in the last month", "Tell me more about the swim" answers from the same notes.
- Two turns after that question, "Which notes was that from" names a note the first answer cited.
- After a question answered from search, "Add a reminder about that to today's plan" writes to the plan and names the subject the answer was about.
- After an edit adding a heading, "actually make that heading level two" changes that heading.

### What each request sends, by level

- Add a projection from the stored history to what a request sends. The stored history, session.json and the panel's transcript stay whole.
- A turn starts at the user's utterance. A correction ModelService (Engine) appends mid-turn as a user message does not start one, so the projection needs the stored history to mark where turns start (D6).
- Levels, by how many turns back a message is (D2):
  - The current turn and the last finished turn go whole.
  - The turn before that keeps its calls and results, with long tool results clipped and long call arguments, such as write_note content, replaced by their length. The applied result already names where an edit landed.
  - Older turns keep the user's words and the turn's final reply. An answer from search keeps its sources (D3). A turn that ended exhausted, stuck, failed or empty has no reply, and keeps a line saying how it ended (D7).
- A refused call and its refusal are dropped once their turn has ended, at every level. The stored history marks which results were refusals (D6). A batch message left with no calls and no words is dropped whole.
- A turn whose stored size passes a cap is treated as one level older (D4).
- Every call that is sent keeps a result, clipped or not, so no call id goes unanswered.
- The projection cuts only between turns, never within one, so a turn's requests share their prefix.

### Landing it deliberately

- Each level lands on its own: dropping refusals first, then clipping the turn before last, then reducing older turns, then the size cap. Each is followed by an eval run of the whole suite and the follow-up cases before the next.
- The transcript's step ranges keep indexing the stored history, not the projection, since ModelService passes the history's length to TranscriptRepository.recordCall (Session).
- The transcript records, per request, how many turns were sent whole and how many reduced, so a report of a forgotten detail can be traced (D5).

## Out Of Scope

- Summarising earlier turns with a model call. If the levels leave a cost worth cutting, that is its own spec.
- Clipping within a turn. The model needs its own results to answer.
- Dropping or rewriting anything stored. The store gains the markers D6 settles, and keeps every message.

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

- [../2026-12-09e-searching-by-date/1-index.md](../2026-12-09e-searching-by-date/1-index.md) - the work before this, which cuts the cost inside a question's turn
- [../../1-upcoming/2026-12-09b-harness-review/3-ideas-1-to-5.md](../../1-upcoming/2026-12-09b-harness-review/3-ideas-1-to-5.md) - idea 1, with where each level comes from in Pi, OpenCode and Vault Operator

### Architecture

- [docs/developer/architecture/5-asking-the-model.md](../../../developer/architecture/5-asking-the-model.md) - open when placing the projection: what one model call is made of, and the order of its messages
