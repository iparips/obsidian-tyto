# Using Tyto

Start a session from the note you want to change, then type or speak an instruction. Each instruction is one turn.

## What to say

Say what you want in your own words. There are no fixed phrases.

These are the examples the eval suite tests, against a sample journal vault.

### Editing a note

| You say                                                                                                               | Tyto does                                                  |
| --------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| "Add a heading Grandma visit to my daily note with a checklist: bring milk, do the conditions report, unpack bedroom" | Adds the heading and an unchecked item for each task       |
| "Add a Reflection to my daily note saying the walk in the Dandenongs was fabulous today"                              | Writes under the existing Reflection heading, with its tag |

### Working with lists

| You say                                     | Tyto does                                                |
| ------------------------------------------- | -------------------------------------------------------- |
| "Add oat milk to my shopping list"          | Finds the list, asks you to confirm it, adds under Dairy |
| "Add call grandma to my plan for this week" | Adds an unchecked item under the plan's To do section    |

### Questions about my notes

A question needs Search the vault to answer questions turned on in [Settings](4-settings.md). While it is off, Tyto replies that search is off, with a link that opens the setting. Where several notes match, Tyto asks you which one.

| You say                                                                        | Tyto does                                                                                         |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| "Which walk did I do in Mornington last week"                                  | Names the walk and the note it came from                                                          |
| "What was the name of the massage therapist I liked from Fernhollow last week" | Picks last week's visit over earlier ones                                                         |
| "What did I find challenging in the last month"                                | Searches the archive too, within that month only                                                  |
| "Summarise my reflections from last week"                                      | Reads each day of last week and names every note                                                  |
| "What were my highlights last month"                                           | Reads every note your reflection tag and highlight words found, and says how many it never opened |

### Corrections and tags

- "actually make that heading level two" follows on from the last turn, so a correction needs no context.
- "suggest tags for this note" offers tags your vault already uses.

Tyto follows how your notes are already laid out: which heading a list item goes under, which tag ends a reflection. A [skill](3-skills-and-instructions.md) that spells out your conventions makes that more reliable.

## Reading the panel

- Each turn lists its steps as they run, and names the note it changed.
- An answer stays in the panel. It is never written into a note.
- Reset clears the session. Otherwise it survives a reload.

## Undo

Press Ctrl+Z, or Cmd+Z on a Mac, in the note. Undo it straight away: the longer you wait, the more history you step back through.

An edit to a note that was not open cannot be undone this way. The panel marks it "Undo not available", so reverse it by hand or from a backup.

## On a phone

Starting a session is in the [README](../../README.md#on-a-phone).

- Leaving Obsidian or locking the screen stops a recording. What you said so far is still used.
- Swiping the panel away does not stop it.
- Keep your skills folder out of a dot-folder. Obsidian Sync does not copy those to a phone.
