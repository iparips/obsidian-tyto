---
created: 2026-12-09
updated: 2026-12-09
---

# Searching By Date: Docs

The replacement text for each doc the change makes stale. Line numbers are as read on 2026-12-09.

## docs/developer/architecture/6-reaching-a-note.md

The Search node at :16:

```text
    Search["NoteGlob, NoteGrep and DailyNoteFinder [Search]<br/>Responsibility: return paths the vault holds"]
```

The bullet at :41, "offering only paths a search returned", becomes "A shortlist the user picks from, offering only paths a search or resolve_date returned." After the guard paragraph at :46, a new paragraph:

```text
A daily note resolve_date names for a day counts as returned. The vault's own daily-notes settings dated it, so the model did not invent the path, and the user still picks it before anything is written to it.
```

## docs/developer/evals/3-how-a-run-works.md

The row at :27, re-padding the table:

```text
| Daily notes                   | evals/vault/.obsidian: daily-notes.json registers the command, and with core-plugins.json dates the notes, served through FakeVault's adapter |
```

## docs/developer/evals/4-the-sample-vault.md

A row in the Layout table, after 5 - Archive:

```text
| .obsidian                                   | daily-notes.json and core-plugins.json, which the harness reads to date notes  |
```

And a bullet under Editing It:

```text
- The daily notes format names month, day and weekday but no year, so an archived note's year comes from its year folder. A note moved out of the archive keeps its date only if its weekday still fits a year near today.
```

## docs/user/5-limits-and-privacy.md

A bullet under "It can get it wrong", after the one about a misheard name:

```text
- It dates your daily notes by the format in Obsidian's Daily notes settings. A note named in another format is dated only if its name holds a date written 2026-11-19, and with the Daily notes core plugin off it cannot search by date.
```
