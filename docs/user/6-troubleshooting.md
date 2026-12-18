# Troubleshooting

| Problem                                                              | Fix                                                                                |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Mic does not work on macOS                                           | Allow Obsidian in System Settings, Privacy and Security, Microphone                |
| 401 error                                                            | Check the API key in settings                                                      |
| Errors after a model change                                          | Empty Reasoning effort: the new model may not accept it                            |
| "Undo not available"                                                 | The edit landed but Ctrl+Z cannot reverse it. Undo it by hand                      |
| "is not a markdown note"                                             | The session is on a canvas, PDF or base. Press Reset and open a note               |
| A turn stops short                                                   | It used its step budget. Raise the budget, or split the instruction                |
| Tyto will not answer questions about my notes, or cannot find a note | Turn on Search the vault to answer questions in settings. Tyto's reply links to it |
| No skills on a phone                                                 | Move the skills folder out of any dot-folder                                       |

## Reporting a turn that went wrong

1. Turn on Copy the session transcript in settings.
2. Repeat the instruction, and click Copy in the panel header.
3. Read it first. It holds your note text, so replace names and numbers you would not publish, keeping the shape.
4. Open an issue at [github.com/iparips/obsidian-tyto/issues](https://github.com/iparips/obsidian-tyto/issues).
