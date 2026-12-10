---
created: 2026-12-10
updated: 2026-12-10
---

# Docs This Makes Stale

Each with its replacement text, landed in the commit that makes it true.

## docs/developer/architecture/4-the-turn.md, Engine's Folders

The table gains a row below tools. The sentence above it says two of engine's folders hold a folder of their own; only turn does today, and with tools/note-reading the sentence becomes true, so it stays as it is.

```markdown
| tools/note-reading | read_note: one note or several, and what the model reads back |
```

## docs/developer/architecture/6-reaching-a-note.md, A Whole-Note Write Checks The Recorded Read

The paragraph starting "read_note records the text it returned" becomes:

```markdown
read_note records the text it returned in NotesReadRepository (engine), and the
latest read of a path wins. A read of several notes records each one it
returned. A note it skipped for its length is not recorded, so a whole-note
write to it needs a read of that note alone first. The guard compares a fresh
TargetNoteWriter.read (engine) against that record, byte for byte. Any
difference means the note changed, and the model is told to read it again.
```

## docs/user/2-using-tyto.md, the questions table

A row after "Summarise my reflections from last week", padded to the table's columns:

```markdown
| "What were my highlights last month" | Reads every note your reflection tag and highlight words found, and says how many it never opened |
```

## No Change

- docs/user/5-limits-and-privacy.md: notes a turn reads already leave the vault as search results, and one call reading several sends nothing a run of single reads did not.
- docs/developer/architecture/2-vocabulary.md: one model call publishing several progress lines is already its stated case.
