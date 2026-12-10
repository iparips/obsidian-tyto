---
created: 2026-12-10
updated: 2026-12-10
---

# Package Index Files: Reviews

## Requirements Review

2026-12-10. Reviewer verdict: not ready. Now ready: every finding is fixed.

### Req-1: The lint rule would reject every test's import of testUtils [fixed]

testUtils gets no index, and the rule rejects any import past another package's index. 92 test files import testUtils by path. The spec also never said whether tests fall under the sweep.

Fixed: In Scope now puts tests under the sweep and the rule, and keeps imports into src/testUtils by path.

### Req-2: The turn scenario skips starting a session [fixed]

The session panel opens only from the ribbon icon or the Start session command (src/main.ts:33-39). Enabling the plugin and opening a note does neither.

Fixed: the When step now starts a session from the ribbon icon.

### Req-3: main.ts is in no package, so the rule's reach over it was unclear [fixed]

main.ts sits at the src root and imports session, settings, wiring and views by path.

Fixed: In Scope says main.ts imports through the indexes like wiring.

### Req-4: Prerequisite status is stale [fixed]

It said model still imports engine. Commit 2a7a05d closed that cycle, and engine-session is being closed in the working tree.

Fixed: Prerequisites says half built and asks for a grep before starting.

### Req-5: The eslint reference points at the wrong lines [fixed]

eslint.config.mjs lines 74-83 turn the rule off for the obsidian mock. They do not show how the obsidianmd config sets it.

Fixed: the reference now points at `eslint --print-config`.

### Req-6: Import counts have drifted [fixed]

The counts read 84 and 240. They are 87 and 244 now, and 190 test files outside testUtils.

Fixed: Motivation and D2 carry the current counts.

## Design Review

2026-12-10. Reviewer verdict: not ready. Now ready: four findings fixed, one parked as D7 and not blocking, one rejected. The reviewer reproduced the script's lists, all 16 lint probes, the trial's green suite and the bundle size.

### Des-1: 3-decisions.md is past the 120-line limit [rejected]

It is 134 lines after Des-3's trim, and index-sweep.py is 189 lines of code.

Rejected: the decisions format keeps every decision in one file, so a resolved decision's record is not split from the open ones. The script is code, not prose.

### Des-2: The design writes D7's answer while D7 is open [parked]

2-indexes.md and 5-docs.md took the index.ts exemption as settled.

Parked: D7 stays open and not blocking. Both files now say the design follows its recommendation, and what changes if the user answers counted.

### Des-3: Two checked assumptions were still listed [fixed]

The bun tree-shaking and vi.mock assumptions were both verified: a 2-byte bundle growth on the trial, and no vi.mock call outside testUtils.

Fixed: both removed from the Requirements assumptions.

### Des-4: Two References line numbers had drifted [fixed]

eslint.config.mjs:6 is a closing brace, with the obsidianmd spread at line 7. Recorder runs to line 84, not 82.

Fixed: design/1-index.md cites :7 and :13-84.

### Des-5: The index did not mark the design prompt spent [fixed]

1-index.md also said "D1 to D6 from the user", and there is no D4.

Fixed: the prompt is marked spent, and the decisions line names D1 to D3, D5 and D6.

### Des-6: The import counts read as disagreeing [fixed]

2-requirements.md gives 86 and 159 files, Req-6 gave 87 and 244, and the design gives 466 imports in 134 files.

Fixed: they measure different things. 2-requirements.md now counts files reaching a file path in another package, models included, by the design's script. The design counts the imports the lint rule flags, models excluded. Req-6 records the requirements stage's own count and stays as written.

## Build Review

2026-12-10. Self-review verdict: ready to push, pending the two in-app checks. Coverage is in [5-test-coverage.md](5-test-coverage.md).

No findings.

### Checks

| Check             | Result                                                                                                                             |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Design delta      | Pass. D1, D3, D5, D6, D8, D9 and D10 each match the code; D7 built as exempt, still open                                           |
| Index contents    | Pass. index-sweep.py list matched the design's table before the moves, after the sweep and after prettier                          |
| Unrequested edits | Pass. Stripping every import statement left each swept file byte-identical to its parent; 134 files changed, as the trial measured |
| Lint rule         | Pass. All 16 rows of the design's probe table give the stated result                                                               |
| New branch tests  | Not applicable. No production branch added                                                                                         |
| Suite             | Pass. 2515 passed, 1 skipped, as before; tsc, lint and verify green                                                                |
| Release bundle    | Pass. 311651 bytes, as the trial measured                                                                                          |
| Load order        | Pass. main.js evaluated under bun with the obsidian mock, with no initialisation error                                             |
| Leftovers         | Pass. No TODO, console call or local path in an added line                                                                         |

### Open questions

- The plugin loading in Obsidian with no console error, and the settings tab opening, are unchecked. Both need a person at the app.

### Pre-existing

- src/testUtils/builders.ts and transcript-documents.ts import chat models through model/providers/types.ts. testUtils is outside the rule by design.
