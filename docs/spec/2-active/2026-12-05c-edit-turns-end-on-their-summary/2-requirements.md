---
created: 2026-12-05
updated: 2026-12-05
---

# Edit Turns End On Their Summary: Requirements

## Motivation

A turn that edited a note can be refused its ending because a search ran earlier in it. The harness then sends the model a correction telling it to answer through answer_from_search. The model has no search answer to give, so it replies again, defensively, and that second reply ends the turn.

The user pays twice. The turn spends an extra model call, and the panel shows "Nothing more to write - the note is exactly as I left it" instead of the summary the model first gave.

Two faults combine:

- SearchAnswerVerdict (engine) judges a turn by whether a glob or grep returned paths. It never asks whether the turn was answering a question or editing a note.
- A glob a skill told the model to run, over that skill's own references folder, counts as a search. Reading instructions is not looking for an answer.

Either fault alone triggers the correction. In the observed turn both did: the journal skill globbed its references, then the model edited the daily note.

## In Scope

### A turn that wrote to a note ends on its reply

Once a turn has applied an edit, a plain text reply ends it. The answer_from_search correction does not fire, and neither does the uncited-path correction (D1).

The spoken tool call check still applies. A call written as text is wrong whatever kind of turn it is.

### Paths under the skills folder are not search results

A glob or grep hit under the skills folder setting is not recorded as a path the turn found by search. It still counts as a path the vault returned, so the model can still open it.

Only the per-turn record changes. The session-scoped record behind open_note keeps every path, as today.

### A question answered from search keeps its correction

A turn that searched the vault outside the skills folder, wrote nothing, and replied in plain text is still corrected, as today.

## Scenarios

### An edit after a skill's reference glob ends on the summary

Given a turn that globbed the skills folder and applied an edit
When the model replies with a summary
Then the turn ends on that summary
And no correction is sent

### An edit after a vault search ends on the summary

Given a turn that grepped notes outside the skills folder and applied an edit
When the model replies with a summary naming a found note without a link
Then the turn ends on that summary
And no correction is sent

### A spoken tool call on an edit turn is still corrected

Given a turn that applied an edit
When the model replies with a tool call written as text
Then the spoken-call correction is sent

### A skill's reference glob alone does not demand answer_from_search

Given a turn whose only search was a glob of the skills folder, and no edit
When the model replies in plain text
Then the turn ends on that reply

### A question answered in plain text is still corrected

Given a turn that grepped notes outside the skills folder and wrote nothing
When the model replies in plain text
Then the answer_from_search correction is sent

### A skill reference stays openable

Given a glob that returned a note under the skills folder
When the model calls open_note on that path
Then the note is opened rather than refused as unseen

## References

### Task

- `src/engine/turn/conversation-turn-runner.ts` - open first: endTextReply() runs the verdict and decides whether a reply ends the turn
- `src/engine/turn/ending/search-answer-verdict.ts` - the three checks and their order; the spoken-call check runs before the search ones
- `src/engine/tools/search-tools-service.ts` - glob() and reported() record hits into both repositories
- `src/engine/turn/turn-repository.ts` - pathsFoundBySearch, the per-turn record, and notesWritten(), the edits this turn applied
- `src/wiring/engine-factory.ts` - constructs SearchToolsService without settings today
- [3-decisions.md](3-decisions.md) - D1 to D4, and the assumptions

### Project

- [../../3-archived/2026-09-18a-searching-for-a-misheard-name/2-requirements.md](../../3-archived/2026-09-18a-searching-for-a-misheard-name/2-requirements.md) - open when judging whether a change weakens the citation rule that spec introduced

### Architecture

- [../../../developer/architecture/4-the-turn.md](../../../developer/architecture/4-the-turn.md) - the closing paragraphs state which record the ending check reads; this change amends that statement
