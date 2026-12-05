---
created: 2026-12-05
updated: 2026-12-05
---

# Edit Turns End On Their Summary: Decisions

## Requirements

### Decisions

### D1: Does an edit turn still get the uncited-path correction? [resolved 2026-12-05]

No. Closed in design: the edit is the result and the note holds it, so the summary is a receipt rather than an answer, and the uncited message names answer_from_search, which is wrong for an edit turn.

A turn can search, then write what it found into the note, then name a found note in its summary. Today that summary is sent back for a link.

| Option                                      | Cost                                                                                                      |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Edit turns skip both search corrections     | A summary may name a source note without a link the user can click                                        |
| Edit turns keep the uncited-path correction | A correction still fires on edit turns, and its wording names answer_from_search, which is wrong for them |

### D2: What counts as under the skills folder? [resolved 2026-12-05]

Each returned path, tested against skillsPath by whole folder segment. Closed in design: it is the only option that also catches a vault-wide grep hitting skill files.

| Option                                             | Cost                                                     |
| -------------------------------------------------- | -------------------------------------------------------- |
| Each returned path, tested against skillsPath      | A glob of the whole vault drops only its skill hits      |
| The glob pattern or grep scope, tested as a prefix | Misses a vault-wide grep that happens to hit skill files |

### Assumptions

- No skill's purpose is to answer a vault question from its own reference files. If one does, its answers lose the answer_from_search correction, and the skills-folder exclusion needs a narrower test.

## Design

### Decisions

### D3: Where does the edit check sit? [resolved 2026-12-05]

In SearchAnswerVerdict.onReply, after the spoken-call check, with notesWritten passed in. The design's "Why The Edit Check Sits In The Verdict" section gives the reasons.

| Option                 | Cost                                                                      |
| ---------------------- | ------------------------------------------------------------------------- |
| In SearchAnswerVerdict | onReply gains a third parameter and every existing test call gains a list |
| In endTextReply        | Has to run the spoken-call check itself to keep it alive on edit turns    |

### D4: How does SearchToolsService read the skills folder? [resolved 2026-12-05]

A `() => string` appended to its constructor and defaulting to skills off. That's the shape engine-factory.ts already uses for maxTurnSteps. A plain string would snapshot a setting the user edits live.

| Option                     | Cost                                                               |
| -------------------------- | ------------------------------------------------------------------ |
| Function, defaulted        | A callback where a value would normally do                         |
| Function, required         | Eighteen test construction sites change for no behaviour they test |
| Skills folder on TurnState | Puts a setting on the interface meant for what a turn has done     |
