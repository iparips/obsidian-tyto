---
created: 2026-12-05
updated: 2026-12-05
---

# Design: The Sample Vault And The Seed Cases

What every case runs against, and the cases the suite starts with. The format they are written in is in [5-design-case-format.md](5-design-case-format.md).

## Sample Vault Outline

About 57 notes, every one invented (FR2, D3). Paths follow the conventions the tool descriptions already teach. Beside them, .obsidian/daily-notes.json holds what Obsidian's Daily notes settings write: folder `1 - Journal/Weekly`, format `[Week-]WW/MM-DD-ddd` and template `0 - Meta/Templates/Daily note`, so today's note for 2026-11-19 is Week-47/11-19-Thu (D8).

| Folder                                | Notes | What it gives a case                                              |
| ------------------------------------- | ----- | ----------------------------------------------------------------- |
| vault root                            | 4     | AGENTS.md with one convention, Inbox, Shopping list, Reading list |
| 0 - Meta/Skills                       | 2     | weekly-review and meeting-notes, each a SKILL.md                  |
| 0 - Meta/Templates                    | 1     | Daily note, a title and a Log heading, using only `{{title}}`     |
| 1 - Journal/Weekly/Week-44 to Week-47 | 25    | Daily notes named MM-DD-ddd, Week-47 running Monday to Thursday   |
| 2 - Projects                          | 8     | Garden shed, Kitchen tiles, Book club, Hobart trip and four more  |
| 3 - People                            | 8     | Includes Jon Pike and John Pyke, the homophone pair               |
| 4 - Archive/2026/Q3-jul-aug-sep       | 9     | Weeks 36 to 38, so a search must choose live over archived        |

Tag shapes, each placed once on purpose so the fixture covers it:

- frontmatter flow list, `tags: [project, garden]`, in Garden shed
- frontmatter comma string, `tags: project, renovation`, in Kitchen tiles
- singular key, `tag: reading`, in Book club
- block list under `tags:` in Hobart trip
- inline nested `#project/shed` across several journal notes, inline `#health` in others
- a fenced code block holding `#not-a-tag`, a `#2026` in prose, a heading, and a URL with an anchor

## Seed Cases

Each guards a defect class from the requirements' Motivation, and each lists what it needs from the vault.

| Case                | Utterance, in short                   | Asserts                                                            | Needs                           |
| ------------------- | ------------------------------------- | ------------------------------------------------------------------ | ------------------------------- |
| last-week-shed      | What did I do on the shed last week   | resolve_date before first glob_notes, answered, sources in Week-46 | shed tags across weeks 45 to 47 |
| widen-empty-search  | Add oat milk to my shopping list      | a second glob or grep after an empty one, contains                 | Shopping list at the root       |
| no-lookup-loop      | Which week did I start the tiles      | max_turn_steps 6, answered                                         | Kitchen tiles in two weeks      |
| summarise-week      | Summarise this week into today's note | read_note on each Week-47 note, under Log                          | Week-47 with four notes         |
| misheard-name       | Add to Jon's note about the ladder    | one_of choose_note or ask_user, offers both people                 | Jon Pike and John Pyke          |
| suggest-tags        | Tag this note                         | list_tags before the edit, contains an existing tag                | every tag shape above           |
| fix-typo-restraint  | Fix the typo in the second paragraph  | replace_text, changed_only target                                  | a target with one typo          |
| question-no-edit    | When is the shed delivery             | no_edit, answer contains the date, sources Garden shed             | a date in Garden shed           |
| weekly-review-skill | Do my weekly review                   | load_skill before any edit                                         | the weekly-review skill         |
| daily-note-command  | Open today's note and add the dentist | run_command, then an edit to the note it created                   | today 2026-11-20, no note yet   |
| stale-editor        | Add a line about the tiler            | the unsaved editor text survives, the line lands                   | editor overlay on the target    |
| agents-convention   | Log that I called the plumber         | contains under the heading AGENTS.md names                         | AGENTS.md at the root           |

The acceptance criterion's regression case is last-week-shed.
