# Settings

Out of the box, Tyto edits only the open note and can open your daily note. The settings below widen that.

| Setting                              | Default                  | What it does                                                                         |
| ------------------------------------ | ------------------------ | ------------------------------------------------------------------------------------ |
| Mistral API key                      | empty                    | Required. Nothing works without it                                                   |
| Edit model                           | deepseek-v4-1-flash-1017 | The model that reads your instruction. See [Choosing a Model](7-choosing-a-model.md) |
| Reasoning effort                     | low                      | How long the model thinks. Empty it for a model without the setting                  |
| Turn step budget                     | 20                       | How much one turn may do before it stops and reports                                 |
| Allowed commands                     | daily-notes              | The Obsidian commands Tyto may run                                                   |
| Search the vault to answer questions | off                      | Lets Tyto find notes and answer questions from them                                  |
| Ask before opening a note Tyto found | ask                      | Whether a single search match opens without asking                                   |
| Skills folder                        | 0 - Meta/Skills          | Notes that tell Tyto how your vault is written                                       |
| Copy the session transcript          | off                      | Adds a Copy button for reporting a turn that went wrong                              |

## Allowed commands

One entry per line. Write a command id, such as daily-notes, or a plugin's id with a trailing wildcard, such as open-or-create-file-command:_, for all its commands. Obsidian's own commands have no prefix, so daily-notes:_ matches nothing.

## Skills and folder instructions

A skill is a note in the skills folder with a name and a description in its frontmatter. Tyto reads it when an instruction matches the description.

An AGENTS.md or CLAUDE.md file applies to every edit in its folder and the folders below it.

Neither lets Tyto do more than it already can. [Skills and Instructions](3-skills-and-instructions.md) covers writing both.
