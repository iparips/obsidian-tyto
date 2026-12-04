---
created: 2026-12-05
updated: 2026-12-05
---

# Unit Tests: The Case And The Vault

## EvalCaseParser

### parse

```text
yaml-parse source; a parse error fails naming the file
require description, given.today, when.utterance and one then section; fail naming the first missing field
apply each default; a decline in choose_note becomes null
today becomes local 09:00 on that date
```

```text
a complete case parses every field
the id is the file name without .yaml; the description is the case's own sentence
a case giving only the required fields takes every default
  runs 5, pass_rate 0.8, open_mode confirm, and no vault section where then names none
fails, naming the file and the field
  YAML that does not parse
  a missing utterance
  a today that is not a date
  a pass_rate outside 0 to 1
  editor text with no target
  a note expectation giving both equals and contains
  an unknown tool name in called, not_called, before or one_of
  a command with the id daily-notes
an unknown key at any level fails, so a misspelt expectation never passes silently
a then naming no section fails, and so does an empty section
each then key parses into its section: vault, tool_calls, conversation
a field in the wrong group fails, naming the group it belongs in
decline in choose_note parses to a null answer
```

## SampleVault

### fromFiles

```text
strip the evals/vault prefix from each path
mtime of each note = modified.yaml entry
fail listing every note with no entry, and every entry naming no note
```

```text
every note is keyed by its vault path
.obsidian/daily-notes.json becomes the daily notes settings, not a note
each note carries its listed mtime
a note with no listed mtime fails, naming it
a listed mtime for a missing note fails, naming it
```

### getNotesFor

```text
the snapshot, with each overlay note added or replaced at the case's instant
```

```text
an overlay note absent from the vault is added
an overlay note present in the vault replaces it
the snapshot is unchanged for the next run
```

## FakeApp

### forCase

```text
FakeVault from the notes, backing a FakeWorkspace
target opened and in front; editor text set where the case gives it
daily-notes registered from the vault's settings; each declared command registered with its effect
```

```text
the target's editor holds the file's text
the target's editor holds the case's editor text over a different file
an unbound case opens no note
a declared command
  creates its note with the given content when absent, then opens it
  opens an existing note without rewriting it
  announces the open, so OpenedNoteWait resolves with its path
daily-notes
  is listed and allowed in every case
  opens today's existing note without rewriting it
  creates an absent note from the template, then opens it
two apps built from one snapshot share no note
```

## DailyNotesSettings

```text
the sample vault's file: 2026-11-19 is 1 - Journal/Weekly/Week-47/11-19-Thu.md
a Monday after a year boundary takes the ISO week, 2027-01-04 in Week-01
an empty file takes Obsidian's defaults: 2026-11-19.md at the root, no template
a file that is not JSON fails
a format with a Moment token outside the mapped set fails, naming the token
{{title}} becomes the note's name; any other variable is left as written
```

### saveOpenEditors

```text
an open editor's unsaved text reaches the vault
a note with no open editor is untouched
```
