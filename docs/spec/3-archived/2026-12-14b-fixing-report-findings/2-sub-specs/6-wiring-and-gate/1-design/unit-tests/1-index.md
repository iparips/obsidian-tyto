---
created: 2026-12-15
updated: 2026-12-15
---

# Unit Tests

The plan for each method this sub-spec adds or changes. Tests that only move with their subject keep their outline and are listed by name; new tests are for the coverage findings and for the classes the splits create. Every file is under src/wiring/tests unless named otherwise.

- [2-wiring.md](2-wiring.md) - the new wiring tests: HarnessToolsFactory, SessionChannels, SessionPanelPropsBuilder and SessionController
- [3-main-and-gate.md](3-main-and-gate.md) - TytoPlugin, through the Plugin mock, and CoverageGate
- [4-moved-and-changed.md](4-moved-and-changed.md) - methods that move or change shape, and the test that already reaches each

## What Moves Unchanged

| Test                                                                                    | From                                | To                                          |
| --------------------------------------------------------------------------------------- | ----------------------------------- | ------------------------------------------- |
| holds no entries when the session is built rather than restored                         | session-panel-props-builder.test.ts | session-starting-point.test.ts, under fresh |
| restores the stored entries into the panel, saying where the session came back          | the same                            | the same, under restoredFrom                |
| adds no restored line when the record holds no entries                                  | the same                            | the same, under restoredFrom                |
| stamps the restored line when the record says it was written                            | the same                            | the same, under restoredFrom                |
| leaves the restored line unstamped when the record was written before the field existed | the same                            | the same, under restoredFrom                |
| leaves the restored line unstamped when the stored time is not a number                 | the same                            | the same, under restoredFrom                |

Every other existing wiring test stays in its file, with its call site changed to the new signature. The three engine-factory tests pass SessionRepositories built over the note's file in place of the file.

## Check Before Finishing

Break each new branch once and confirm exactly one test fails: the code-unit-tests skill's last step. The coverage gate then confirms every function in wiring and main.ts runs.
