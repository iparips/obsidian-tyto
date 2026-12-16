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
| Source complexity   | 2      | 2     |
| Test eslint         | 207    | 153   |

The nine files hold only what task 11 expects: anEngine's CRAP, length and complexity in builders.ts, and twoSteps's length in transcript-documents.ts. The seven fakes, their tests and the obsidian mock are off the list.

### Findings Gained Outside This Sub-spec

None. Two coverage findings vary between full runs of one tree; see Pre-existing below.

### Where The Build Left The Design

- Type-aware mode reads tsconfig.type-aware.json at best effort, not tsconfig.json at complete: D1.5.
- fallow reports no function length, since ESLint owns it: D1.6.
- The mock split showed five members nothing calls, which were deleted with Modal: 1-design/05-obsidian-mock.md.
- Type-aware mode clears 4 of D14's 21 fake members, and the new getFolderByPath test a fifth, so the D14 comments cover 16.

## Build Review

2026-12-14. Verdict: ready. Test coverage: [2-build/2-test-coverage.md](2-test-coverage.md).

### Build-1: The config turned on fallow's large-function check [fixed]

ignorePatterns makes fallow 3.57.0 list 226 large functions, 218 of them test describe blocks, which the report had never ranked. The first fix lifted the limit for tests only, which changed a report limit the parent fixes.

Fixed: the user settled D1.6. Length is ESLint's, so .fallowrc.jsonc sets health.maxUnitSize past any function, and the report lists no large function.

### Build-2: The design's fake member counts went stale [fixed]

1-design/04-test-helpers.md said fallow reports five members on fake-vault and on fake-workspace, and 21 across the fakes. Type-aware mode and the new getFolderByPath test leave three, three and 16.

Fixed: both tables, the Other Fakes paragraph and 1-design/02-design.md's row give the counts the build left.

### Build-3: ancestorsOf's empty-prefix filter has no test [rejected]

src/testUtils/obsidian/fake-vault.ts line 205 filters the empty prefix a leading-slash path yields, and no test states such a path.

Rejected: no Obsidian path starts with a slash and no test builds one, so a test would assert a state no caller produces. The filter keeps the old loop's answer, per the design.

### Checks

| Check             | Result                                                                                                                     |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Design delta      | Three departures, each recorded: D1.5's tsconfig and best effort, D1.6's length check, and the mock's five deleted members |
| Unrequested edits | One whitespace commit from verify's prettier; the 63 test files the move touched change import lines only                  |
| New branch tests  | ancestorsOf has three new tests; its empty-prefix filter is Build-3                                                        |
| Leftovers         | None: the only TODO hits are a note-path constant in edit-engine-model-chosen.test.ts                                      |

### Open Questions

- The fallow-type-aware install on the ubuntu runner is unchecked until the next CI report job. The lockfile carries the Linux TypeScript binary.
- Every CI install, the build and evals jobs included, now fetches the TypeScript 7 binary the companion needs, though only the report job uses it.

### Pre-existing

- Coverage of SessionPanelPropsBuilder's listener props varies between full runs of one tree, 14 or 23 of 33 functions, so its coverage findings and instruction-listeners.ts's can come and go between reports.
- The parent's 1-requirements/4-decisions.md line 298 and sub-spec 4's 1-design/unit-tests/4-small-packages.md line 95 name the fakes' old paths.
