---
created: 2026-12-05
updated: 2026-12-05
---

# Edit Turns End On Their Summary: Unit Tests

One heading per production method, in build order.

## SkillsFolder

New file `src/skills/tests/skills-folder.test.ts`.

### contains

```text
folder = skillsPath trimmed, leading and trailing slashes removed
if folder is empty: false
return notePath starts with folder + "/"
```

```text
skills path set
  a note inside the folder is contained
  a note in a nested folder is contained
  a note in a sibling folder sharing the name as a prefix is not contained
  a note elsewhere in the vault is not contained
skills path written with a trailing slash
  a note inside the folder is contained
skills path empty or blank
  no note is contained
```

## SearchAnswerVerdict

`src/engine/turn/ending/tests/search-answer-verdict.test.ts`. Existing calls gain an empty notesWritten list and keep their assertions.

### onReply

```text
if reply is a spoken call: correct with the spoken-call message
if a note was written or no path was found: no correction
otherwise: the uncited message, else the wrong-ending message
```

```text
a note was written this turn
  a search found paths and the reply cites them
    needs no correcting
  a search found paths and the reply names one uncited
    needs no correcting
  the reply is a tool call written as text
    needs correcting with the spoken-call message
no note was written
  existing cases, unchanged
```

## SearchToolsService

`src/engine/tests/harness-tools-glob.test.ts` and `harness-tools-grep.test.ts`.

### glob

```text
session record takes every path
turn record takes the paths SkillsFolder.at(skillsPathFn()) does not contain
```

```text
skills path set
  a hit under the skills folder is recorded for the session, not for the turn
  a hit elsewhere is recorded for both
skills path changed between two globs
  the second glob filters against the new path
no skills path given
  every hit is recorded for both
```

### grep

```text
same split as glob, through reported()
```

```text
skills path set
  a hit under the skills folder is recorded for the session, not for the turn
  a hit elsewhere is recorded for both
```

## ConversationTurnRunner

`src/engine/tests/conversation-turn-runner-answer-correction.test.ts`.

### endTextReply

```text
verdict = SearchAnswerVerdict.onReply(reply, pathsFoundBySearch, notesWritten())
```

```text
a search found notes and an edit applied this turn
  ends the turn on the reply
  leaves the history free of any correction
a skills-folder glob was the only search, no edit
  ends the turn on the reply
```
