---
created: 2026-12-05
updated: 2026-12-05
---

# Design: The Sample Vault

What every case runs against. The cases written against it are in [4-seed-cases.md](4-seed-cases.md).

## Sample Vault Outline

About 52 notes, every one invented (FR2), the low end of D3's range, since every note a case reads is paid for on every run (NFR4). Paths follow the conventions the tool descriptions already teach. Beside them, .obsidian/daily-notes.json holds what Obsidian's Daily notes settings write: folder `1 - Journal/Weekly`, format `[Week-]WW/MM-DD-ddd` and template `0 - Meta/Templates/Daily note`, so today's note for 2026-11-19 is Week-47/11-19-Thu (D8).

| Folder                                           | Notes | What it gives a case                                                                                                                            |
| ------------------------------------------------ | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| vault root                                       | 3     | AGENTS.md shaped like the developer's own vault instructions: conventions, vault layout and the journal skill's variables; Shopping list, Inbox |
| 0 - Meta/Skills                                  | 2     | lists and journal, each a SKILL.md, described below                                                                                             |
| 0 - Meta/Templates                               | 1     | Daily note: a title, a Log and a Reflection heading, using only {{title}}                                                                       |
| 1 - Journal/Weekly/Week-46 and Week-47           | 13    | Daily notes named MM-DD-ddd, each with Log and Reflection, and a Plan per week; Week-47 runs Monday to Thursday                                 |
| 5 - Archive/2026/Personal/Journal/Q4-oct-nov-dec | 24    | Week-43 to Week-45, already filed, so a question reaching past last week must search the archive                                                |
| 5 - Archive/2026/Personal/Journal/Q3-jul-aug-sep | 9     | Daily notes in Week-36 to Week-38 folders                                                                                                       |

Older weeks are filed in the archive now and then, by hand, so 1 - Journal/Weekly holds the recent weeks but not a fixed number of them; the journal skill says older weeks are archived by hand now and then, and AGENTS.md gives both roots as variables, as the developer's own vault does. Here Weekly holds the last two. The archive keeps the developer's shape, <year>/Personal/Journal/<quarter>, rather than the shorter one in answer_from_search's example path. The facts and decoys the question cases need: the early swim as the challenge in two archived Week-44 reflections, the tax return and the headwind as September's challenges and nothing called a challenge from 1 November on, a second Mornington walk in Week-44, and an earlier Fernhollow massage with a different therapist in Week-44. Every journal note's reflection carries the #reflection tag, as the journal skill asks.

## The Two Skills

Both are vault content in the plugin's skill format: a folder holding SKILL.md, whose frontmatter gives a name and a description the prompt lists, and whose body the model reads through load_skill.

lists, described as how to add to a list or a plan:

- Add an item as an unchecked checklist line, `- [ ] item`, in lower case as said.
- In Shopping list, under the aisle section the item belongs to: Produce, Dairy, Pantry or Household.
- In a week's Plan, under To do, unless the user names a day, then under that day's heading.
- Never duplicate an item already on the list; say it is there instead.

journal, described as loading before any dated note is found, read or written, and saying an archived entry is still a journal entry:

- It takes JOURNAL_ROOT, ARCHIVE_ROOT and JOURNAL_LAYOUT from AGENTS.md's Skills Variables table, as the developer's journal skill takes them from the vault instructions.
- The journal root holds the recent weeks; the archiver, run by hand, keeps the latest two and moves the rest, so the root may hold a few more. Anything older than the current week is searched across the whole vault or both roots.
- A reflection goes under the Reflection heading, as its own paragraph, ending with the #reflection tag.
- Never add a second Reflection heading; add to the one there.
- A new heading the user asks for goes above Reflection, at the same level as Log.
- New entries go to the current week, never into the archive.

Tag shapes, each placed once on purpose so the fixture covers them, all in journal and list notes:

- frontmatter flow list, `tags: [journal, walk]`, in the Week-46 note with the Mornington walk
- frontmatter comma string, `tags: list, groceries`, in Shopping list
- singular key, `tag: plan`, in Week-47's Plan
- block list under `tags:` in Week-45's Plan
- inline nested `#health/massage` in the massage notes, inline `#walk` in the walk notes, inline `#reflection` in every reflection
- a fenced code block holding `#not-a-tag`, a `#2026` in prose, a heading, and a URL with an anchor, in Inbox
