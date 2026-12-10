# Limits and Privacy

## It can get it wrong

A model decides what you meant, and the same words can give a different edit on another day.

- It can mishear a name, then search for a word you never said.
- It dates your daily notes by the format in Obsidian's Daily notes settings. A note named in another format is dated only if its name holds a date written 2026-11-19, and with the Daily notes core plugin off it cannot search by date.
- It can pick the wrong heading, list or note where several fit.
- It can answer from the notes it happened to read, not the best ones.
- A long instruction can run out of steps with some edits made and others not. Tyto then says what it changed and what it did not, and suggests a Turn step budget that would fit. It may ask before starting an instruction far too big for the budget.

Check the panel after each turn, treat an answer as a pointer to its notes, and keep your vault backed up.

## What it does not do

- Use any provider but Mistral, or a local model.
- Promise results on a model other than the default.
- Take recordings over 60 minutes. A longer one is refused, and the panel lets you retry.

## What leaves your vault

Tyto talks only to Mistral, at api.mistral.ai, and only during a turn you start. There is no telemetry.

- Your audio, to transcribe it.
- Your instruction and the open note.
- Matched skills, folder instructions and search results, when a turn uses them.

Your API key is stored in the plugin's folder in your vault and sent only to Mistral.

The default model was built by DeepSeek, but Mistral hosts it. Your notes go only to Mistral, an EU company, not to the DeepSeek Platform API, based in China. Mistral's [privacy policy](https://legal.mistral.ai/terms/privacy-policy/) covers what happens to them.
