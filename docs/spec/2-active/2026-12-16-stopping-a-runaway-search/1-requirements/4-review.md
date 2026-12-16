---
created: 2026-12-16
updated: 2026-12-16
---

# Review: Requirements

## Requirements Review

2026-12-16. The reviewer said not ready; with the six fixes below the stage is ready.

### Req-1: A check expected a console line nothing produces [fixed]

The check on the model hearing why read the refusal from the developer console, and `grep -rn "console\." src` finds no tool logging. A refusal reaches the panel as a Refused step, through TextReturned.refusing (src/engine/tools/outcomes/harness-tool-outcomes.ts:30).

Fixed: the check now reads the Refused grep_notes step in the panel, and Setup no longer opens the console.

### Req-2: The unit test could not finish in under a second against a 1-second limit [fixed]

In Scope asked for a catastrophic pattern to finish in well under a second, while D2 stops it only after 1 second. The suite runs under happy-dom, which has no Worker.

Fixed: the test runs in a real worker thread with the limit shortened, and vite.config.mts joins References.

### Req-3: The tag lines' protection left its limit and outcome open [fixed]

SearchToolsService.grep records the grep's paths before running the tag search (src/engine/tools/search-tools-service.ts:56-60), so a stalled tag match had no stated result.

Fixed: In Scope gives the tag match the same 1-second limit per tag name, and a stopped tag match fails the whole call with no paths recorded.

### Req-4: References missed the build script, the test environment and the refusal path [fixed]

Fixed: package.json, vite.config.mts and src/engine/tools/outcomes/harness-tool-outcomes.ts join Task.

### Req-5: Two acceptance checks had compound Thens [fixed]

Fixed: each is split into two checks, one behaviour each.

### Req-6: Code mentions lacked their system, and a table cell held backticks [fixed]

Fixed: References name each class with its system, and the D1 table cell is plain text.
