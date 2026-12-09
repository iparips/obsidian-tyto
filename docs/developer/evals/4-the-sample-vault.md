# The Sample Vault

evals/vault is a small invented vault, about fifty notes, shaped like the developer's own so the model meets the same layout, instructions and skills it meets in real use. Every note in it is invented: never copy a note from a real vault or a session transcript into it, since the repository is public.

## Layout

| Path                                        | What it gives a case                                                            |
| ------------------------------------------- | ------------------------------------------------------------------------------- |
| AGENTS.md                                   | Conventions, the vault layout, and the Skills Variables the journal skill reads |
| Shopping list.md, Inbox.md                  | A list in aisle sections, and a note of tag edge cases                          |
| 0 - Meta/Skills                             | The journal and lists skills                                                    |
| 0 - Meta/Specs                              | A spec dated in its name, the decoy for questions about the user                |
| 0 - Meta/Templates                          | The daily note template                                                         |
| 1 - Journal/Weekly                          | The recent weeks, Week-46 and Week-47, one daily note per day and a Plan        |
| 5 - Archive/2026/Personal/Journal/<quarter> | Older weeks, filed as the developer's archiver files them                       |
| .obsidian                                   | daily-notes.json and core-plugins.json, which the harness reads to date notes   |

Today in every seed case is Thursday 2026-11-19, so Week-47 is this week and Week-46 last week.

## Why It Mirrors A Real Vault

The archive rule is loose on purpose. Older weeks are archived by hand now and then, so Weekly holds the recent weeks but not a fixed number of them, and the journal skill says only that. A question reaching past last week has to search the archive as well, which challenges-last-month tests.

## Decoys

Each question case has one note holding the answer and at least one decoy a careless search would find: the same place in another week, the same name with another therapist, a challenge from outside the span asked about. The case's rationale lists both by path, so a case can be checked by hand.

## Editing It

- evals/modified.yaml gives each note its modification time, since git keeps none. A note moved or added needs a line there.
- Prettier skips evals/vault, because a reflow changes what the model reads.
- A fact a case depends on is moved together with its rationale: change the note, then the paths the case lists.
- The daily notes format names month, day and weekday but no year, so an archived note's year comes from its year folder. A note moved out of the archive keeps its date only if its weekday still fits a year near today.
