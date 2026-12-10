---
created: 2026-12-10
updated: 2026-12-10
---

# Closing The Package Cycles: Design

Model stops importing engine, and engine and commands stop importing session, by moving four values and one repository, adding one port, and replacing ToolNoteOpening (Session) with two retarget events. The panel behaves as today apart from the three cases in the table.

- [2-retarget-split.md](2-retarget-split.md) - the session move and the turn move, who publishes each, and how the panel reads them
- [3-interfaces.md](3-interfaces.md) - every type the change adds or whose signature it changes
- [4-recording-fake.md](4-recording-fake.md) - the fake of the port that five engine tests read back
- [5-moves.md](5-moves.md) - each file that moves, its importers, and the mistral test
- [6-overview-rewrite.md](6-overview-rewrite.md) - the replacement text for the overview and four other architecture docs
- [../unit-tests/1-index.md](../unit-tests/1-index.md) - the unit-test plan
- [../7-tasks.md](../7-tasks.md) - the build order, one green commit at a time

## Behaviour Change

| Concern                                                                  | Today                                                                 | New                                                                    |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| A tool opens a note, file-open fires                                     | One report, byUser false: next turn and running turn both follow      | Session move, then turn move: the same two effects                     |
| A tool opens a note that already has an editor, so no file-open          | One report from ToolDispatcher, byUser false                          | Turn move only: the same two effects                                   |
| The user opens a note, no tool opening one                               | One report, byUser true: next turn follows, running turn keeps label  | Session move only: the same                                            |
| The user opens a note while a tool is opening one (D4)                   | Read as the tool's: the running turn is relabelled                    | Session move only: the running turn keeps its label                    |
| open_note on the note the user already moved to mid-turn (D4)            | Nothing published: the running turn keeps the old label               | Turn move: the running turn is relabelled                              |
| A command opens a non-markdown file, such as a canvas (D9)               | Session bound to the file, both labels say no note                    | Session unbound, turn move to no note: both labels say no note         |
| Imports                                                                  | model reads engine; engine and commands read session                  | Each arrow points one way; no cycle in the overview                    |
| Transcript contents, history, prompt, release 3 fixture                  | -                                                                     | Unchanged                                                              |

The non-markdown row is not one of D4's two cases; the user settled it as D9. The design questions the requirements left are closed as D5 to D8.

## Out Of Scope

- The package index files: 2026-12-10b-package-index-files.
- Whether testUtils is exempt from the construction rule.
- Moving TOOL_SCHEMAS (Engine Tools) out of engine.
- The size of src/engine/turn, already 12 files. This change adds nothing to it.
- Renaming retarget's channel or hooks props, such as onTargetNoteChanged (Session Views), which keep their names.

## References

- [../2-requirements.md](../2-requirements.md) - why each cycle is open and what moves
- [../3-decisions.md](../3-decisions.md) - D1 to D4 from the user; D5 to D8 closed in design; D9 from the user
- [docs/developer/architecture/1-overview.md](../../../../developer/architecture/1-overview.md) - The Dependency Rule, the Packages table and the flowchart this rewrites
- [docs/developer/architecture/2-vocabulary.md](../../../../developer/architecture/2-vocabulary.md) - target and retarget, the two words the event names use
