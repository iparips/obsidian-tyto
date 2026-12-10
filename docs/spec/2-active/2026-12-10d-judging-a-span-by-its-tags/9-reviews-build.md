---
created: 2026-12-10
updated: 2026-12-10
---

# Judging A Span By Its Tags: Build Reviews

## Build Review

2026-12-10: self-review after commit 7, verify green. Three findings, all fixed. Two checks wait on the user: the live-vault read and the Evals run, which needs a push.

Coverage: [test-coverage/1-index.md](test-coverage/1-index.md).

### Build-1: A refused read of several recorded a skipped note [fixed]

NoteReadToolService.readSeveral (Engine Tools, new) recorded every outcome before checking whether any note was read. A call whose notes all failed or were skipped was refused but left a skipped note in pathsReturnedByVault, against the unit-test plan's "records nothing". The test asserting it carried the plan's name and the opposite expectation.

Fixed: recording moved after the refusal in src/engine/tools/note-reading/note-read-tool-service.ts, and the test now asserts nothing recorded.

### Build-2: The 7-tasks.md commit 7 step misses the seed-cases list [fixed]

src/testUtils/evals/case/tests/seed-cases.test.ts lists every case id, so adding highlights-last-month failed it.

Fixed: the id is added, and 7-tasks.md commit 7 now names that file.

### Build-3: A test helper named for ten built any number [fixed]

tenNotes in src/engine/tests/harness-tools-read-several.test.ts built 30 and 31 paths.

Fixed: renamed notesNumbered.

### Checks

| Check              | Result                                                                                                                                     |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Design delta       | Pass after Build-1. Every interface in design/3-read-note-interfaces.md, the grep row, the tag match and design/5-prompt.md match the code |
| Unrequested edits  | Pass. Beyond the design: the seed-cases id (Build-2), and prettier re-padding the user guide table the new row widened                     |
| New branch tests   | Pass. Every new branch has a direct test; see the coverage gaps                                                                            |
| Leftovers          | Pass. No TODO, debug logging or local paths; TODO hits are a test constant                                                                 |
| Construction sites | Pass. 19 existing HarnessToolsService sites unchanged; one new test file adds a 20th                                                       |
| Bundle field order | Pass. main.js from build:dev assigns noteReadToolService after the parameter properties                                                    |
| Grep expectations  | Pass. No existing grep test changed expectation in commit 2                                                                                |
| Release-3 fixture  | Pass. Unchanged and green                                                                                                                  |
| Live vault read    | Pending. Installed into the configured vault; the user asks a question that reads notes                                                    |
| Evals workflow     | Pending. Needs a push the user approves                                                                                                    |

### Open questions

- The live-vault check after commit 3 was replaced by reading the bundle's constructor, and the read itself runs once against the commit 7 build.

### Pre-existing

- src/engine/tool-dispatcher.ts is 365 lines against the 120 limit; this change adds 8.
- src/search/note-grep.ts sits at the 120-line limit; this change adds 1.
