<img src="tyto-logo.png" alt="Tyto" width="200">

# Tyto

> [!WARNING]
> Tyto is in alpha and not yet reliable. Expect some edits to miss or land in the wrong place, and check what it changed. See [It Can Get It Wrong](#it-can-get-it-wrong).

Talk to your notes and they change. Say "add apples, bananas and pears under Shopping", and the edit lands in the note you are looking at.

Hands-free voice editing and dictation for Obsidian, on desktop and mobile. Tyto sorts out what to write from where to put it, with no fixed phrases to learn.

## Table of Contents

1. [Getting Started](#getting-started)
2. [It Can Get It Wrong](#it-can-get-it-wrong)
3. [What It Does Not Do](#what-it-does-not-do)
4. [What Leaves Your Vault](#what-leaves-your-vault)
5. [User Guide](#user-guide)
6. [Contributing and Releasing](#contributing-and-releasing)

## Getting Started

1. Install Tyto from Settings, Community plugins, Browse, and enable it.
2. Create a Mistral API key at console.mistral.ai, and paste it into Settings, Tyto, Mistral API key.

Each turn sends what you say and the open note to Mistral. See [What Leaves Your Vault](#what-leaves-your-vault).

### Your first turn

Use a scratch note, so you can see what an edit looks like before trusting Tyto with notes you care about.

1. Open the note and click the Tyto icon in the ribbon. The Tyto panel opens on the right.
2. Type "add a heading called Test at the start of the file", then Send.
3. Click Mic, say "rename heading Test to Done", then click Stop.
4. Say "make a list of apples, bananas and pears under a heading called Shopping".
5. Say "actually make that heading level two".
6. Press Ctrl+Z, or Cmd+Z on a Mac, to undo the last edit.

If something fails, the panel says what. To have Tyto find other notes or answer questions from your vault, see [Settings](https://github.com/iparips/obsidian-tyto/blob/main/docs/user/4-settings.md).

### On a phone

1. Open the note you want to edit.
2. Pull down on the note to open the command palette, and run "Tyto: Start session".
3. The Tyto panel slides in from the right. Swipe it away to see the note, and swipe in from the right edge to bring it back.

To start Tyto in one tap, add "Tyto: Start session" to the toolbar in Settings, Mobile, Manage toolbar options.

## It Can Get It Wrong

A model decides what you meant, so the same words can give a different edit on another day.

- It can mishear a name, or pick the wrong heading, list or note.
- Some edits cannot be undone with Ctrl+Z. The panel marks them "Undo not available".
- Check the panel after each turn, undo wrong edits straight away, and keep your vault backed up.

More in [Limits and Privacy](https://github.com/iparips/obsidian-tyto/blob/main/docs/user/5-limits-and-privacy.md).

## What It Does Not Do

- No provider but Mistral, and no local model. You need your own API key.
- No guarantee for other models. DeepSeek V4.1 Flash at low reasoning effort is the default and the recommended model: it passed every case in the eval suite, the best result of the models tried. You can change it under Edit model in settings, and [Choosing a Model](https://github.com/iparips/obsidian-tyto/blob/main/docs/user/7-choosing-a-model.md) compares the others and gives the id to enter for each. They run untested, and a smaller model is likelier to misread you.
- No endless turns. A turn stops after twenty steps by default, and reports what it did.
- No recordings over 60 minutes. Five minutes of speech is well within the limit.

## What Leaves Your Vault

Tyto talks only to Mistral, at api.mistral.ai. There is no telemetry and no analytics.

During a turn you start, it sends your audio, your instruction and the open note. Skills, folder instructions and search results go too when a turn uses them. Your key stays in your vault and goes only to Mistral.

The default model was built by DeepSeek, but Mistral hosts it. Your notes go only to Mistral, an EU company, not to the DeepSeek Platform API, based in China. Mistral's [privacy policy](https://legal.mistral.ai/terms/privacy-policy/) covers what happens to them.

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
