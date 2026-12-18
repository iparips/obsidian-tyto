---
created: 2026-12-18
updated: 2026-12-18
---

# Review: Saying Search Is Off, Build

## Build Review

2026-12-18: ready. The build delivers the design; two minor findings were fixed and one rejected. Test coverage is in [review-test-coverage/1-index.md](review-test-coverage/1-index.md).

### Build-1: ToolCatalogue.offer's comment contradicts itself [fixed]

src/engine/tools/schemas/tool-catalogue.ts:32-34 read "fixed for a turn, except where the user turns search on or off part way through: ... so no tool drops out part way through". The clause the design asked for was spliced into the existing sentence, so its second half denied the exception it had just made.

Fixed: the original two lines are restored byte for byte, and the exception follows as its own sentence on a third line.

### Build-2: Two tests cover one branch of ModelsRole.searchRules [fixed]

src/model/prompt/tests/system-prompt-search-off.test.ts:101-110 ran "gives no search-off reply" through it.each over commands allowed and not, with a ternary in the body. With search on, ModelsRole.searchRules (Model) returns SEARCH_ON_RULES whatever the commands, so the second run is data variation on the same branch.

Fixed: one test, "gives no search-off reply", with commands allowed and search on.

### Build-3: buildEngine is a one-caller helper extracted for the line limit [rejected]

The handoff lists buildEngine in src/wiring/tests/engine-factory.test.ts:49 as cleared for tests/max-lines-per-function, and it has one caller, runTurn. CONTRIBUTING.md § Code Review counts a one-caller helper as a workaround.

Rejected: buildEngine is a named step of runTurn, building an engine with the publisher and session parts no test asserts on, so runTurn reads as a table of contents. Inlining it and dropping runTurn's two flag branches still left runTurn at 22 lines against a limit of 20.

### Checks

| Check             | Result                                                                                                                                                                                    |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Spec delta        | Pass. Every section of 3-prompt-changes.md, 5-settings.md, 6-evals.md and 7-docs.md is in the code; the departures the handoff records hold                                               |
| Unrequested edits | Pass. Every changed line serves the design; seed-cases.test.ts is the handoff's recorded addition                                                                                         |
| New branch tests  | Pass, with the gaps in the coverage index                                                                                                                                                 |
| Leftovers         | Pass. No TODO, debug logging, local path or story number in the diff                                                                                                                      |
| Rules             | Pass after Build-1 and Build-2, against code-generation and code-unit-tests. The ToolCatalogue.offer comment runs to three lines, over the two-line ceiling, to carry the design's clause |
| Repo rules        | Pass. bun run report:branch leaves reports/priorities.md listing no file                                                                                                                  |
| Suppressions      | Pass. The diff adds no eslint-disable, fallow-ignore, v8 ignore or config change                                                                                                          |
| Line moves        | Build-3 rejected. The other cleared findings are fixes: an import replaced by toMatchObject, a parameter rename and two prettier reformats                                                |
| Gate              | Pass. bun run verify on the final tree: 2858 tests passed, lint, fallow and build clean                                                                                                   |

### Open questions

None.

### Pre-existing

- None found on the lines the change touched.
