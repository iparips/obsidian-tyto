---
created: 2026-12-18
updated: 2026-12-18
---

# Docs Edits

The replacement text for each doc the requirements name, plus the eval docs, which gain the new case field, and AGENTS.md, whose fixture history goes stale. Prettier pads the tables when `bun run verify` runs.

## README, What It Does

The table gains a Needs search column. Each row but the correction needs search: the list, the plan and the reflections are notes other than the open one, and the walk is a question.

```markdown
| You say                                       | Tyto does                                             | Needs search |
| --------------------------------------------- | ----------------------------------------------------- | ------------ |
| "Add oat milk to my shopping list"            | Finds the list, checks it with you, adds under Dairy  | Yes          |
| "Add call grandma to my plan for this week"   | Adds an unchecked item under the plan's To do section | Yes          |
| "Which walk did I do in Mornington last week" | Answers in the panel, naming the note it read         | Yes          |
| "Summarise my reflections from last week"     | Reads each day's note and names every one             | Yes          |
| "actually make that heading level two"        | Follows on from the last turn                         | No           |
```

The first bullet under it becomes:

```markdown
- It edits the open note, and can find, open and edit others once you turn on Search the vault to answer questions, which starts off.
```

## README, Getting Started

A third step joins the list after the API key step:

```markdown
3. Optional: turn on Settings, Tyto, Search the vault to answer questions. It lets Tyto answer questions about your notes and find notes other than the open one. It starts off because a search sends the text of the notes it matched to Mistral. While it is off, Tyto replies that search is off, with a link to the setting.
```

In Your first turn, the closing paragraph loses its pointer to Settings, since step 3 replaces it:

```markdown
If something fails, the panel says what.
```

## docs/user/2-using-tyto.md

Line 42, "A question needs vault search turned on: see [Settings](4-settings.md). Where several notes match, Tyto asks you which one.", comes out of the end of What to say. Its replacement sits under the Questions about my notes heading, above the table:

```markdown
A question needs Search the vault to answer questions turned on in [Settings](4-settings.md). While it is off, Tyto replies that search is off, with a link that opens the setting. Where several notes match, Tyto asks you which one.
```

## docs/user/6-troubleshooting.md

A row after "A turn stops short":

```markdown
| Tyto will not answer questions about my notes, or cannot find a note | Turn on Search the vault to answer questions in settings. Tyto's reply links to it |
```

## docs/user/4-settings.md

The search row's description becomes:

```markdown
| Search the vault to answer questions | off | Lets Tyto find notes and answer questions from them. Off, Tyto replies naming this setting, with a link to it |
```

## docs/developer/evals/5-writing-a-case.md

A section after Assert The Result, Not The Route:

```markdown
## Search Off

A case runs with vault search on. given.search_enabled: false turns it off, for a case about what the model does without search: the reply it gives a question, or the work it still does on the open note.
```

## AGENTS.md

CLAUDE.md is a symlink to AGENTS.md. In § Prompt Changes Are Behaviour Changes, the sentence on the fixture's history, at AGENTS.md:106-107, becomes:

```markdown
The fixture began as release 3's prompt, gained the earlier-turns statement
in 2026-12-09f-forgetting-earlier-turns, and gained the search-off rules in
2026-12-18-saying-search-is-off.
```
