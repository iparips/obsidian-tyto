---
created: 2026-12-05
updated: 2026-12-05
---

# Design: The Sample Vault

What every case runs against. The cases written against it are in [4-seed-cases.md](4-seed-cases.md).

## Sample Vault Outline

About 52 notes, every one invented (FR2), the low end of D3's range, since every note a case reads is paid for on every run (NFR4). Paths follow the conventions the tool descriptions already teach. Beside them, .obsidian/daily-notes.json holds what Obsidian's Daily notes settings write: folder `1 - Journal/Weekly`, format `[Week-]WW/MM-DD-ddd` and template `0 - Meta/Templates/Daily note`, so today's note for 2026-11-19 is Week-47/11-19-Thu (D8).

| Folder                                | Notes | What it gives a case                                                                                                                 |
| ------------------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------ |
| vault root                            | 3     | AGENTS.md with one convention, Shopping list, Inbox                                                                                  |
| 0 - Meta/Skills                       | 2     | lists and journal, each a SKILL.md, described below                                                                                  |
| 0 - Meta/Templates                    | 1     | Daily note: a title, a Log and a Reflection heading, using only {{title}}                                                            |
| 1 - Journal/Weekly/Week-43 to Week-47 | 37    | Daily notes named MM-DD-ddd, each with Log and Reflection, and a Plan per week; Week-47 runs Monday to Thursday                      |
| 4 - Archive/2026/Q3-jul-aug-sep       | 9     | Daily notes in Week-36 to Week-38 folders, as answer_from_search's example path has them, so a search must choose live over archived |

The decoys the question cases need: reflections and a challenge in Week-45, a second Mornington walk in Week-44, an earlier Fernhollow massage with a different therapist in Week-44. Every journal note's reflection carries the #reflection tag, as the journal skill asks.

## The Two Skills

Both are vault content in the plugin's skill format: a folder holding SKILL.md, whose frontmatter gives a name and a description the prompt lists, and whose body the model reads through load_skill.

lists, described as how to add to a list or a plan:

- Add an item as an unchecked checklist line, `- [ ] item`, in lower case as said.
- In Shopping list, under the aisle section the item belongs to: Produce, Dairy, Pantry or Household.
- In a week's Plan, under To do, unless the user names a day, then under that day's heading.
- Never duplicate an item already on the list; say it is there instead.

journal, described as how to write in a daily note:

- A reflection goes under the Reflection heading, as its own paragraph, ending with the #reflection tag.
- Never add a second Reflection heading; add to the one there.
- A new heading the user asks for goes above Reflection, at the same level as Log.

Tag shapes, each placed once on purpose so the fixture covers them, all in journal and list notes:

- frontmatter flow list, `tags: [journal, walk]`, in the Week-46 note with the Mornington walk
- frontmatter comma string, `tags: list, groceries`, in Shopping list
- singular key, `tag: plan`, in Week-47's Plan
- block list under `tags:` in Week-45's Plan
- inline nested `#health/massage` in the massage notes, inline `#walk` in the walk notes, inline `#reflection` in every reflection
- a fenced code block holding `#not-a-tag`, a `#2026` in prose, a heading, and a URL with an anchor, in Inbox
