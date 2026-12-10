---
created: 2026-12-10
updated: 2026-12-10
---

# Judging A Span By Its Tags: Requirements

## Motivation

A judgement question such as "what were my highlights last month?" is answered by grepping the span for the vault's reflection tag. That rule, from 2026-12-09g-answering-when-i-last, did its job on a real vault on 2026-12-10, in 4 turn steps and 7 of 20 calls. The answer still had four faults, all visible from the tool calls alone.

### What the run did

- Step 1 loaded the journal skill, resolved "last month" to a 31-day span and listed the tags. The listing showed reflection and its children: reflection/gratitude, reflection/wins, reflection/struggles and reflection/incident.
- Step 2 grepped #reflection over the span with the meta folders excluded. It searched 24 daily notes and returned 8, each with an excerpt. Its result ended matching tags: none.
- Step 3 grepped #reflection/(gratitude|wins) over the same span, and read 4 of the 8 notes in the same step. The second grep returned 2 notes, both already among the 8.
- Step 4 answered: six bullets, cited inline, and one line naming the harder entries it left out.

### The faults

- The second grep could find nothing new. Every #reflection/gratitude line contains #reflection, so the first grep had already returned every note the second could. It cost a call, and it signals the model did not see that a tag's grep covers its children.
- matching tags: none was false. The grep compares its pattern against tag names without their #, and the pattern #reflection begins with one, so no tag matched. The prompt tells the model none means the vault has no tag for those words.
- 16 of the 24 notes in the span were never opened, because they carry no reflection tag. A highlight written without one was missed, and the answer did not say so. The vault's own journal skill, as the run loaded it, asks for exactly that line in its Read Across Entries step 5.
- The answer spoke of the user in the third person: "saddened him", "his family". Nothing in the prompt says whom an answer addresses.

### Why it read 4 notes of 8

The model chose from the excerpts. The four it skipped showed a struggle, an incident and two uncomfortable moments in their first lines, so it judged them not highlights. That held for the excerpts it saw. But an excerpt shows one match, and one of the skipped notes held two, so a second reflection in it went unseen.

Budget was not the reason. Reads in one step cost half a call each, so the other four would have cost two.

The prompt gives two rules that pull apart here. "Answer from what that grep found ... rather than reading the rest of the span" says excerpts suffice. "List the span's notes ... and read them with read_note" for a highlights question says read. The vault's journal skill adds "Read the entries the search returned before drawing anything from them". D1 settles which wins.

## In Scope

### A tag grep covers its children

- The search section tells the model that a grep for a tag also returns every line carrying a tag beneath it, so reflection finds reflection/gratitude. A grep for a child of a tag already grepped in the same span is not sent.
- A grep's matching tags list compares the pattern against each tag both with and without its # (D3). The pattern #reflection then lists reflection and every tag beneath it, so the result itself shows the children were covered.
- Two existing grep rules change to match. The rule to grep again with the tags matching tags names skips a tag beneath one the grep already searched for. The rule to add any tag matching tags showed into a word's alternation does not apply to a judgement question's tag, which stays in its own grep.

### A judgement question reads what its tag and its words found

- A judgement question greps the span twice in one step: once for the reflection tag alone, and once for an alternation of words the question implies, such as grateful|enjoy|happy|fun for highlights (D2). The tag stays out of the word alternation, as today, so its hits do not crowd the words out.
- Where the two greps return fewer than 30 notes between them, the model reads every one before answering (D1). The excerpts choose nothing.
- Where they return 30 or more, the model summarises from the excerpts (D1).
- A grep row keeps its one excerpt and, where some of the note's matches fall outside it, says how many: (3 matches, 2 outside the excerpt). A row whose matches all sit inside the excerpt reads as today. The prompt tells the model to read a note with matches outside its excerpt in full before judging it (D5).
- The rules that told the model to answer from excerpts, or to list the span and read it, give way to this one for a judgement question. The answer-from-the-grep rule still holds for a question a word answers.
- The answer ends with one line saying how many of the span's notes neither grep reached (D6). The grep results name the notes searched and the notes returned.

### read_note reads several notes in one call

- read_note takes a list of paths and returns each note's contents under its own header line, within the limits D8 sets (D7).
- A path that does not resolve, or a note over 20,000 characters, is named as unread in the result with the reason, and the other notes still arrive (D8). One path read on its own returns its note whole, however long.
- At most 30 paths per call.
- Each note a multi-path read returns is recorded as read, as a one-path read records it today, so write_note and the edit tools accept it. A note skipped for its length is not recorded, and an edit that needs it reads it on its own first.
- The panel and the transcript show one progress line per note read, as today.
- The prompt tells the model to read a judgement question's notes in one read_note call.

### An answer addresses the user as you

- The search section's answer rules say an answer from the user's notes speaks to the user as you, and to the people in the notes by name (D4).
- Writing into a note is unchanged: a journal entry the model writes in the user's voice stays in the first person.

### An eval case covers it

- A case in evals/cases/questions-about-my-notes asks for last month's highlights against the sample vault. The span holds a tagged note whose first match is a struggle and whose second is a highlight, and an untagged note recording a good day in words the word grep matches.
- The sample vault tags every October daily note with reflection alone, so the case adds its notes through given.notes, as recovery-by-tag does: the mixed note carrying reflection/struggles and reflection/gratitude, and the untagged note.
- It passes when both notes are sources. The case format has no assertion that rules out a call by its arguments, so the absence of a child-tag grep is checked by hand, in 4-acceptance-criteria.md.

The release-3 prompt fixture is untouched: the search section appears only where search is on.

## References

### Task

- src/model/prompt/system-prompt-sections/search-section.ts - open first: the tag-alone, matching-tags, answer-from-the-grep and answer rules this spec edits
- src/search/tag-reader.ts - findTagsMatching, which strips the # from the tag but not from the pattern
- src/engine/tools/tool-schemas.ts - the read_note schema, which takes one path today
- src/engine/tools/harness-tools-service.ts - readNote, which records the read for the edit tools and returns one progress line
- src/search/models/search-hit.ts and src/search/note-grep.ts - the first-match excerpt, the row whose match count D5 rewords, and the 30-note span cap D1 rests on
- src/search/search-report.ts - the searched-the-N-notes line the coverage count is read from
- evals/cases/questions-about-my-notes/recovery-by-tag.yaml - the case the new one sits beside, and the way it adds notes through given.notes

### Project

- [2026-12-09g-answering-when-i-last](../../3-archived/2026-12-09g-answering-when-i-last/1-index.md) - open when changing the matching-tags line or the tag-alone rule: both came from it

### Architecture

- [docs/developer/evals/5-writing-a-case.md](../../../developer/evals/5-writing-a-case.md) - open when writing the eval case
