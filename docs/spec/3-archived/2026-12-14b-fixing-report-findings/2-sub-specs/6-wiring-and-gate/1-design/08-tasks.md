---
created: 2026-12-15
updated: 2026-12-15
---

# Build Order: Wiring, Main And The Gate

Sub-specs 1 to 5 have merged, so the build starts from main in this worktree, alone. Each commit leaves typecheck, bun run test and bun run lint green. Run bun run verify before each, and commit any prettier reformatting of untouched files on its own.

## The Fixes

The report rules stay report-only through these, so each fixes findings without lint knowing.

| Commit | What                                                                                                                                              | Design                                    |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| W1     | readSettingsFn and buildFactoryFn in the two tests; aChoiceEntry's export dropped                                                                 | 07-test-fixes.md                          |
| W2     | TurnResult to TurnEnding, file and every derived name; 4-the-turn.md line 10                                                                      | interfaces/2-engine-side.md               |
| W3     | SessionRepositories and the new build; HarnessToolsFactory and its test; run-session's call and its unused target; engine-factory.test reshaped   | 05-wiring.md; interfaces/1-index.md       |
| W4     | SessionChannels and its test, with listenerFn; the builder calls it                                                                               | 05-wiring.md; unit-tests/2-wiring.md      |
| W5     | SessionStartingPoint and PanelHost; the builder's new constructor and build; the six tests move; the three new builder tests                      | 05-wiring.md; 07-test-fixes.md            |
| W6     | SessionController's new constructor, hostFor and the startNewSession test; main.ts's call site; SessionLeaf leaves wiring's index; 7-the-panel.md | 05-wiring.md                              |
| W7     | The Plugin mock and FakeSessionWorkspace.on; main.ts's addStartSessionEntryPoints; src/tests/main.test.ts                                         | 06-main.md; unit-tests/3-main-and-gate.md |

W3 goes before W4 and W5 because both call the new build. W6 needs W5's PanelHost. W7 goes last among the fixes, so main.test.ts is written against the controller it will keep.

After W7, bun run report should list, for src, only the sites in [04-suppressions.md](04-suppressions.md), and the six .tsx components D3.8's limit clears. A wiring or main.ts finding still listed is a miss to fix before G1.

## The Gate

| Commit | What                                                                                                                                                                                       | Design                                           |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------ |
| G1     | max-classes-per-file into eslint.config.mjs's new source and test blocks, at error; its 9 comments                                                                                         | 03-gate.md; 04-suppressions.md                   |
| G2     | max-params; its 19 comments                                                                                                                                                                | the same                                         |
| G3     | no-restricted-syntax and max-depth, the loop and hook selectors merged into the .tsx blocks; its 16 sites                                                                                  | the same                                         |
| G4     | max-lines-per-function, the tests plugin and tests/max-lines-per-function, complexity, the .tsx 60-line block; its 21 comments                                                             | the same                                         |
| G5     | max-lines, 120 for source and 240 for tests                                                                                                                                                | 03-gate.md                                       |
| G6     | no-param-reassign; its comment                                                                                                                                                             | the same                                         |
| G7     | @typescript-eslint/naming-convention with D7's filter; D13's two comments                                                                                                                  | the same                                         |
| G8     | Delete eslint.report.config.mjs and report.config.mjs's eslintConfig; test-files.test.mjs reads eslint.config.mjs; the report docs                                                         | 03-gate.md, One ESLint Config; D6.7              |
| F1     | CoverageGate and its test in the report package, with its exports entry and README section; scripts/coverage-gate.mjs; test:coverage replacing test in verify and the workflow's Test step | 03-gate.md, Coverage; interfaces/3-panel-side.md |
| F2     | lint:fallow in package.json and verify; the Build workflow's step                                                                                                                          | 03-gate.md, fallow                               |

G1 to G7 each follow a check: `bun run lint` fails with the rule added and no comments, naming exactly the rows 04-suppressions.md gives that commit. Then the comments go in and lint passes. A finding the table does not list is a miss in the fixes, not a new suppression.

G8's docs: docs/developer/3-code-health-report.md lines 11, 29, 31, 32, 43 and 45, and AGENTS.md line 93, per [09-docs.md](09-docs.md).

F1's docs: 3-code-health-report.md line 37 and the package README's new section. F2's: 3-code-health-report.md lines 23, 41 and 55, and the verify line and its gloss in AGENTS.md, CONTRIBUTING.md line 21 and docs/developer/1-building-and-installing.md line 12. All per [09-docs.md](09-docs.md).

## Before Handover

- bun run report lists no source or test file, and no security finding: the parent's acceptance check.
- The two regression checks in the parent's 1-requirements/3-acceptance-criteria.md, each on a scratch change, discarded: a loop in note-grep.ts fails lint; an unused export fails verify through fallow.
- A test removed from a wiring test file, on a scratch change, fails test:coverage naming the function it ran.
- The Build workflow on the branch's pull request runs both new steps green. The report job still runs beside it.
- The Evals workflow on the branch, run by the user: W3 changes how every eval run builds its engine. Never run the evals locally.
