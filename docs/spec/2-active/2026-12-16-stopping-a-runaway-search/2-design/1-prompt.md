---
created: 2026-12-16
updated: 2026-12-16
---

# Design Prompt

Spent: the design was written in the same CI run as the requirements, since CI starts no new session at a handover.

```text
Design the spec in docs/spec/2-active/2026-12-16-stopping-a-runaway-search. Design only: write no production code and change nothing under src.

Read 1-requirements/1-requirements.md, then 3-decisions.md, then 2-acceptance-criteria.md. D1 to D3 are settled: the design implements them and does not reopen them.

The change: grep_notes and its tag lines run the model's pattern in a Web Worker, stopped after 1 second on one note, and the refusal and the tool's description tell the model which patterns stall and what to write instead.

Load the sdd skill and run its Write Design workflow, which ends with the design review and the build handover. Read CONTRIBUTING.md § Code Conventions, Package Layout, Tests and Code Review. Drop design-format.md's Logging content: nothing in src/search logs.

Verify before trusting, read 2026-12-16: SearchToolsService.grep records the grep's paths before it runs the tag search (src/engine/tools/search-tools-service.ts:56-60), and the suite runs under happy-dom, which has no Worker.

The decision with teeth is D1: the plugin's first worker, shipped inside the single main.js and testable under happy-dom.

Plan the unit tests against src/search/grep/tests/note-grep.test.ts, src/search/tests/tag-reader.test.ts and src/engine/tools/tests/harness-tools-grep.test.ts.

Where the spec is wrong, report and fix it rather than designing around it.
```
