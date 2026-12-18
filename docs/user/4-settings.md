# Settings

Out of the box, Tyto edits only the open note and can open your daily note. The settings below widen that.

| Setting                              | Default                  | What it does                                                                                                  |
| ------------------------------------ | ------------------------ | ------------------------------------------------------------------------------------------------------------- |
| Mistral API key                      | empty                    | Required. Nothing works without it                                                                            |
| Edit model                           | deepseek-v4-1-flash-1017 | The model that reads your instruction. See [Choosing a Model](7-choosing-a-model.md)                          |
| Reasoning effort                     | low                      | How long the model thinks. Empty it for a model without the setting                                           |
| Turn step budget                     | 20                       | How much one turn may do. Tyto names a number to raise it to when a task needs more                           |
| Allowed commands                     | daily-notes              | The Obsidian commands Tyto may run                                                                            |
| Search the vault to answer questions | off                      | Lets Tyto find notes and answer questions from them. Off, Tyto replies naming this setting, with a link to it |
| Ask before opening a note Tyto found | Ask which note           | Ask which note, or Open the only match where a search finds just one                                          |
| Skills folder                        | 0 - Meta/Skills          | Notes that tell Tyto how your vault is written                                                                |
| Copy the session transcript          | off                      | Adds a Copy button for reporting a turn that went wrong                                                       |

## Allowed commands

One entry per line. Write a command id, such as daily-notes, or a plugin's id with a trailing wildcard, such as `open-or-create-file-command:*`, for all its commands. Obsidian's own commands have no prefix, so `daily-notes:*` matches nothing.

## Skills and folder instructions

Skills and AGENTS.md files tell Tyto how your vault is written. Neither lets it do more than it already can. [Skills and Instructions](3-skills-and-instructions.md) covers writing both.
