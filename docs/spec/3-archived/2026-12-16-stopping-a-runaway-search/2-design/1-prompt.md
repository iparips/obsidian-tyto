---
created: 2026-12-16
updated: 2026-12-16
---

# Design Prompt

Spent: the design was written in a CI run, since CI starts no new session at a handover.

```text
Design the spec in docs/spec/3-archived/2026-12-16-stopping-a-runaway-search. Design only: write no production code and change nothing under src.

Read 1-requirements/1-requirements.md, then 3-decisions.md, then 2-acceptance-criteria.md. D1 to D3 are settled: the design implements them and does not reopen them.

The change: NoteGrep and TagReader (Search) compile the model's pattern with re2js in place of RegExp, so matching is linear. A pattern RE2 cannot compile is refused with its reason, and grep_notes's pattern description says which syntax works and which is refused.

Load the sdd skill and run its Write Design workflow, which ends with the design review and the build handover. Read CONTRIBUTING.md § Code Conventions, Package Layout, Tests and Code Review. Drop design-format.md's Logging content: nothing in src/search logs.

Verify before trusting: re2js's README, section "Translating Regular Expressions", lists what RE2JS.translateRegExp changes and what RE2JS.compile (re2js) rejects.

Plan the unit tests against src/search/grep/tests/note-grep.test.ts, src/search/tests/tag-reader.test.ts and src/engine/tools/tests/harness-tools-grep.test.ts.

Where the spec is wrong, report and fix it rather than designing around it.
```
