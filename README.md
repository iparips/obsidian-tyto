<img src="tyto-logo.png" alt="Tyto" width="200">

# Tyto

> [!WARNING]
> A model decides each edit, so check what it changed. Ctrl+Z undoes it. See [It Can Get It Wrong](#it-can-get-it-wrong).

Talk to your notes and they change. Say "add apples, bananas and pears under Shopping", and the edit lands in the note you are looking at.

Voice editing and dictation for Obsidian, on desktop and mobile. Tyto sorts out what to write from where to put it, with no fixed phrases to learn.

## Table of Contents

1. [What It Does](#what-it-does)
2. [Getting Started](#getting-started)
3. [It Can Get It Wrong](#it-can-get-it-wrong)
4. [What It Does Not Do](#what-it-does-not-do)
5. [What Leaves Your Vault](#what-leaves-your-vault)
6. [User Guide](#user-guide)
7. [Contributing and Releasing](#contributing-and-releasing)

## What It Does

| You say                                       | Tyto does                                             | Needs search |
| --------------------------------------------- | ----------------------------------------------------- | ------------ |
| "Add oat milk to my shopping list"            | Finds the list, checks it with you, adds under Dairy  | Yes          |
| "Add call grandma to my plan for this week"   | Adds an unchecked item under the plan's To do section | Yes          |
| "Which walk did I do in Mornington last week" | Answers in the panel, naming the note it read         | Yes          |
| "Summarise my reflections from last week"     | Reads each day's note and names every one             | Yes          |
| "actually make that heading level two"        | Follows on from the last turn                         | No           |

- It edits the open note, and can find, open and edit others once you turn on Search the vault to answer questions, which starts off.
- It follows how your vault is written: a [skill](https://github.com/iparips/obsidian-tyto/blob/main/docs/user/3-skills-and-instructions.md) tells it where things go.
- It asks before opening a note it found, and asks which note where several match.
- An answer names the notes it came from, and is never written into a note.
- A turn that runs long stops and reports what it did.

More examples in [Using Tyto](https://github.com/iparips/obsidian-tyto/blob/main/docs/user/2-using-tyto.md#what-to-say).

## Getting Started

1. Install Tyto from Settings, Community plugins, Browse, and enable it.
2. Create a Mistral API key at console.mistral.ai, and paste it into Settings, Tyto, Mistral API key.
3. Optional: turn on Settings, Tyto, Search the vault to answer questions. It lets Tyto answer questions about your notes and find notes other than the open one. It starts off because a search sends the text of the notes it matched to Mistral. While it is off, Tyto replies that search is off, with a link to the setting.

Each turn sends what you say and the open note to Mistral. See [What Leaves Your Vault](#what-leaves-your-vault).

### Your first turn

Use a scratch note, so you can see what an edit looks like before trusting Tyto with notes you care about.

1. Open the note and click the Tyto icon in the ribbon. The Tyto panel opens on the right.
2. Type "add a heading called Test at the start of the file", then Send.
3. Click Mic, say "rename heading Test to Done", then click Stop.
4. Say "make a list of apples, bananas and pears under a heading called Shopping".
5. Say "actually make that heading level two".
6. Press Ctrl+Z, or Cmd+Z on a Mac, to undo the last edit.

If something fails, the panel says what.

### On a phone

1. Open the note you want to edit.
2. Pull down on the note to open the command palette, and run "Tyto: Start session".
3. The Tyto panel slides in from the right. Swipe it away to see the note, and swipe in from the right edge to bring it back.

To start Tyto in one tap, add "Tyto: Start session" to the toolbar in Settings, Mobile, Manage toolbar options.

## It Can Get It Wrong

A model decides what you meant, so the same words can give a different edit on another day. It can mishear a name, or pick the wrong heading, list or note.

Check the panel after each turn, undo a wrong edit straight away, and keep your vault backed up. Some edits cannot be undone with Ctrl+Z, and the panel marks them "Undo not available".

More in [Limits and Privacy](https://github.com/iparips/obsidian-tyto/blob/main/docs/user/5-limits-and-privacy.md).

## What It Does Not Do

- No provider but Mistral, and no local model. You need your own API key.
- No guarantee on a model other than the default. See [Choosing a Model](https://github.com/iparips/obsidian-tyto/blob/main/docs/user/7-choosing-a-model.md).
- No recordings over 60 minutes.

## What Leaves Your Vault

Tyto talks only to Mistral, at api.mistral.ai, and only during a turn you start. There is no telemetry and no analytics.

A turn sends your audio, your instruction and the open note, plus any skills, folder instructions and search results it uses. The default model was built by DeepSeek but is hosted by Mistral, so nothing goes to DeepSeek.

More in [Limits and Privacy](https://github.com/iparips/obsidian-tyto/blob/main/docs/user/5-limits-and-privacy.md#what-leaves-your-vault).

## User Guide

- [Using Tyto](https://github.com/iparips/obsidian-tyto/blob/main/docs/user/2-using-tyto.md) - what to say, reading the panel, undo, and using it on a phone
- [Skills and Instructions](https://github.com/iparips/obsidian-tyto/blob/main/docs/user/3-skills-and-instructions.md) - teaching Tyto how your vault is written, with skills and AGENTS.md files
- [Settings](https://github.com/iparips/obsidian-tyto/blob/main/docs/user/4-settings.md) - every setting, and how to let Tyto reach past the open note
- [Limits and Privacy](https://github.com/iparips/obsidian-tyto/blob/main/docs/user/5-limits-and-privacy.md) - what goes wrong, what it cannot do, and what is sent to Mistral
- [Troubleshooting](https://github.com/iparips/obsidian-tyto/blob/main/docs/user/6-troubleshooting.md) - common errors, and reporting a turn that went wrong
- [Choosing a Model](https://github.com/iparips/obsidian-tyto/blob/main/docs/user/7-choosing-a-model.md) - the default, the other models tried, and the id to enter for each

## Contributing and Releasing

[CONTRIBUTING.md](CONTRIBUTING.md) covers setup, and links to the developer docs: building, releasing, the architecture, the evals and manual testing. Why each feature behaves as it does is in [docs/spec](docs/spec/3-archived).
