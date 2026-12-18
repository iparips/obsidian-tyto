---
created: 2026-12-18
updated: 2026-12-18
---

# Review: Saying Search Is Off

## Requirements Review

2026-12-18. Reviewer verdict: not ready. All eight findings fixed; the requirements are ready.

### Req-1: The default install's prompt was missed [fixed]

With daily-notes allowed by default (src/settings/settings.ts:33), search off sends the widened reach line, and command-section.ts:30 and question-section.ts:17-20 still tell the model to search and offer choose_note. The spec described only the no-command prompt.

Fixed: Motivation describes both prompts; In Scope requires no section to mention search with search off; References lists both files; the assumption is reworded.

### Req-2: The dictation eval needs an assertion the harness lacks [fixed]

ConversationParser.parseReply (eval harness) reads only `contains` (src/testUtils/evals/case/parse/conversation-parser.ts:37-40), so "no search-off reply" cannot be checked.

Fixed: Evals adds a "does not contain" reply assertion. Later superseded: the user asked for two search-off cases, and the edit case is judged by the note, so no negative assertion is needed.

### Req-3: The no-note-open message was referenced but not scoped [fixed]

no-note-bound-message.ts asks the user to open a note when search is off, so a question with no note open would get "open a note".

Fixed: In Scope gives a vault question with no note open the search-off reply, and keeps "open a note" for an edit. Taken as the default rather than parked, since the recommendation stands unanswered.

### Req-4: The acceptance setup could not support its checks [fixed]

Setup named no note recording a walk, and left the allowed commands unstated, so the no-command prompt got no hand check.

Fixed: Setup adds the walk note and the default daily-notes command; a new check empties the allowed commands.

### Req-5: The docs line sits in a different section [fixed]

"A question needs vault search turned on" is docs/user/2-using-tyto.md:42, ending What to say after Corrections and tags.

Fixed: the Docs bullet and the reference say where it moves from and to.

### Req-6: An Out of Scope item had no proposal behind it [fixed]

"Turning search on by default" was not proposed by anyone.

Fixed: removed; Motivation keeps why the default stays off.

### Req-7: Code mentions lacked their system, and References ran long [fixed]

searchEnabled and app.setting calls carried no system; Task listed nine entries.

Fixed: systems added; References cut to seven, ordered by impact.

### Req-8: D1's options did not include what was decided [fixed]

The Decision was a link in the reply, which no option described.

Fixed: D1 gains option 3, and its Decision names it.
