---
name: journal
description: >
  Load before finding, reading, writing or editing any dated note. An archived entry is still a
  journal entry: older weeks are archived by hand now and then, so a search of the journal folder
  alone reaches only the recent weeks. Load to write in a daily note, including reflections and new
  headings, and equally to read across entries: "what did I write about X", "summarise my week",
  "what did I say about X last month", or any span of time such as "lately" or "since August".
---
# Journal

Take `JOURNAL_ROOT`, `ARCHIVE_ROOT` and `JOURNAL_LAYOUT` from the Skills Variables table in the vault instructions.

## Where entries are

- The journal root holds the recent weeks only. The archiver keeps the latest two and moves the rest to the archive root, but it is run by hand, so the journal root may hold a few more.
- The archive root holds the same week folders once moved, under `<year>/Personal/Journal/<quarter>/`, so a path built for one root does not match in the other.
- For anything older than the current week, search the whole vault, or both roots, before reporting that nothing matched.

## Writing

- A reflection goes under the Reflection heading, as its own paragraph, ending with the #reflection tag.
- Never add a second Reflection heading. Add to the one that is there.
- A new heading the user asks for goes above Reflection, at the same level as Log.
- New entries go to the current week, never into the archive.
