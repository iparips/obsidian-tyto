---
created: 2026-12-14
updated: 2026-12-14
---

# Sub-spec 5: Eval Harness

| Stage  | Reviewed | Findings |
| ------ | -------- | -------- |
| Design | no       |          |
| Build  | no       |          |

Requirements, decisions and acceptance criteria are the parent's: [../1-index.md](../1-index.md).

- [0-prompt-design.md](0-prompt-design.md) - the prompt handing this sub-spec's design to a fresh session

Fixes src/testUtils/evals, the eval harness and its own tests: 37 test files with findings. Runs after sub-spec 1, beside 2, 3 and 4; it shares almost no files with them.

## Owns

- src/testUtils/evals, less its entry-file declarations, which sub-spec 1 makes (D15)

## Waits On

- Sub-spec 3, for one file: the clone in summary-markdown.ts goes once TranscriptMetadata's streamMedians is exposed

## Watch

- The evals run only in CI. The parent's evals check is this sub-spec's end-to-end test
