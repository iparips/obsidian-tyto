---
created: 2026-12-14
updated: 2026-12-14
---

# Build Review: Sub-spec 1, Report Setup And Shared Test Helpers

## Build

2026-12-14. Every task landed, one commit each, bun run verify green on each.

### Report Totals

bun run report against the commit before this sub-spec, then after its last commit.

| Count               | Before | After |
| ------------------- | ------ | ----- |
| Source files listed | 105    | 97    |
| Test files listed   | 115    | 86    |
| Source unused       | 59     | 11    |
| Test unused         | 31     | 0     |
| Source complexity   | 2      | 8     |
| Test eslint         | 207    | 153   |

The nine files hold only what task 11 expects: anEngine's CRAP, length and complexity in builders.ts, and twoSteps's length in transcript-documents.ts. The seven fakes, their tests and the obsidian mock are off the list.

### Findings Gained Outside This Sub-spec

- Six source functions gained a large-function finding, per D1.6: search-section.ts's rules, SessionPanel, reduce in panel-reducer.ts, useRecording, useRecordingLevel and useEngineEvents. Each already carries the ESLint length finding for the same function.
- None other. Two coverage findings vary between full runs of one tree; see Pre-existing below.

### Where The Build Left The Design

- Type-aware mode reads tsconfig.type-aware.json at best effort, not tsconfig.json at complete: D1.5.
- The config lifts fallow's large-function limit for tests: D1.6.
- The mock split showed five members nothing calls, which were deleted with Modal: design/4-obsidian-mock.md.
- Type-aware mode clears 4 of D14's 21 fake members, and the new getFolderByPath test a fifth, so the D14 comments cover 16.

## Build Review

2026-12-14. Verdict: ready, with one finding parked for the user (D1.6). Test coverage: [8-test-coverage.md](8-test-coverage.md).

### Build-1: D1.6 changes a report limit the parent fixes [parked]

The parent's Out of Scope keeps the report's limits as they are, beyond D7 and D11. .fallowrc.jsonc line 18 lifts fallow's maxUnitSize for the test globs, which is such a change, made so the 218 describe blocks the config surfaced stay off the report as they always were.

Parked: D1.6 in [3-decisions.md](3-decisions.md). The alternative is to keep them, and let the test sub-specs suppress or split 218 describe callbacks.

### Build-2: The design's fake member counts went stale [fixed]

design/3-test-helpers.md said fallow reports five members on fake-vault and on fake-workspace, and 21 across the fakes. Type-aware mode and the new getFolderByPath test leave three, three and 16.

Fixed: both tables, the Other Fakes paragraph and design/1-index.md's row give the counts the build left.

### Build-3: ancestorsOf's empty-prefix filter has no test [rejected]

src/testUtils/obsidian/fake-vault.ts line 205 filters the empty prefix a leading-slash path yields, and no test states such a path.

Rejected: no Obsidian path starts with a slash and no test builds one, so a test would assert a state no caller produces. The filter keeps the old loop's answer, per the design.

### Checks

| Check             | Result                                                                                                                      |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Design delta      | Three departures, each recorded: D1.5's tsconfig and best effort, D1.6's test override, and the mock's five deleted members |
| Unrequested edits | One whitespace commit from verify's prettier; the 63 test files the move touched change import lines only                   |
| New branch tests  | ancestorsOf has three new tests; its empty-prefix filter is Build-3                                                         |
| Leftovers         | None: the only TODO hits are a note-path constant in edit-engine-model-chosen.test.ts                                       |

### Open Questions

- The fallow-type-aware install on the ubuntu runner is unchecked until the next CI report job. The lockfile carries the Linux TypeScript binary.
- Every CI install, the build and evals jobs included, now fetches the TypeScript 7 binary the companion needs, though only the report job uses it.

### Pre-existing

- Coverage of SessionPanelPropsBuilder's listener props varies between full runs of one tree, 14 or 23 of 33 functions, so its coverage findings and instruction-listeners.ts's can come and go between reports.
- The parent's 3-decisions.md line 298 and sub-spec 4's unit-tests/4-small-packages.md line 95 name the fakes' old paths.
