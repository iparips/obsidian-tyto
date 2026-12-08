# Skills and Instructions

Tyto works best when it knows how your vault is written. Two kinds of note tell it: skills, for a task such as adding to a list, and instruction files, for everything in a folder.

Neither lets Tyto do more than it already can. They change how it edits, not what it may touch.

## Skills

A skill describes one kind of task, such as writing a journal entry or adding to a shopping list. Tyto sees every skill's description on each turn, and reads the rest of a skill only when your instruction matches it.

### Writing a skill

1. Open the skills folder, 0 - Meta/Skills by default. Change it under [Settings](4-settings.md).
2. Make a folder for the skill, named after it, such as lists.
3. Inside it, make a note called SKILL.md.
4. Start the note with a name and a description, then write the steps below them.

```markdown
---
name: lists
description: How to add to a list or a plan, such as the shopping list or a week's plan.
---

# Lists

- Add an item as an unchecked checklist line, in lower case as said.
- In the shopping list, put the item under its aisle section: Produce, Dairy, Pantry or Household.
- Never add an item that is already on the list. Say it is there instead.
```

### What makes a skill work

- The description decides when the skill is used. Name the notes and the tasks it covers, in the words you would say.
- Keep the steps short and concrete. Say where things go and how they are written, not why.
- One skill per task. A long skill covering everything is matched too often and followed loosely.
- Skills must sit one folder below the skills folder. A SKILL.md anywhere else is not read.
- Keep the skills folder out of a dot-folder, or Obsidian Sync will not copy it to a phone.

Tyto reads only the name, the description and the text of SKILL.md. Scripts and other files a skill folder holds for other tools are ignored.

## Instruction files

An AGENTS.md note applies to every edit in its folder and in the folders below it. Use one for rules that hold for a whole area of the vault, such as "dates in this folder are written 2026-12-09" or "every meeting note ends with an Actions heading".

- A file in the vault root applies everywhere.
- Where several folders up the path have one, Tyto reads them all, nearest last, so the nearest wins a disagreement.
- A CLAUDE.md works the same way. Where a folder has both, Tyto reads the AGENTS.md only.
- Very long instruction files are cut from the furthest folder first, so keep them short.
- Tyto keeps the first copy it reads for the rest of the session. After editing one, press Reset so the next turn sees the change.

## Learning more

Both formats are shared with coding agents, so their guides apply here too.

- [Agent Skills specification](https://agentskills.io/specification) - the open format a skill follows
- [Skill authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) - Anthropic's guide to descriptions and concise steps
- [AGENTS.md](https://agents.md/) - the open format for instruction files

Those guides are written for code. In Tyto, a skill describes your notes rather than a codebase, and it cannot run scripts.
