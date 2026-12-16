---
created: 2026-12-14
updated: 2026-12-15
---

# Build Review: Sub-spec 3, Session

## Build Review

Self-review, 2026-12-14, after the last build step was green. Verdict: six findings, all fixed; the build is ready for the PR. Coverage is in [2-build/2-test-coverage.md](2-test-coverage.md).

### Build-1: A builder in an expected value [fixed]

SessionPanelRecording.test's two-dispatch case built its expected record with aPanelTurn and aChoiceEntry, as 1-design/07-test-helpers.md asked. A builder in an assertion hides what the case expects, against the code-unit-tests skill.

Fixed: the record is a plain constant, DECLINED_CHOICE_TURN, beside the describe; the design row now says so.

### Build-2: progress-entries.test over the test file limit [fixed]

The regenerated report gave progress-entries.test 277 counted lines against 240, a split the design had not foreseen.

Fixed: progress-entries-spend.test takes the charged and provider-call describes.

### Build-3: The markdown render mock's names [fixed]

entry-markdown-render.test's mock named its parameter importOriginal and its fields load and unload, three naming findings the suppressions list does not carry.

Fixed: importOriginalFn, methods in place of fields, and a hoisted unloadFn the case asserts on.

### Build-4: Dropping RestoreSessionFn's export leaked a private type [fixed]

fallow reported a private-type leak on SessionView's constructor once the export went, at session-view.tsx line 33.

Fixed: the type is inlined into the constructor parameter, with its comment.

### Build-5: The moved Web Audio fakes drew unused-member findings [fixed]

fallow analyses src/testUtils as source, so FakeAnalyser and FakeAudioContext's members read as unused once they left the test file.

Fixed: both take the file-level fallow-ignore the other fakes there carry, with its reason.

### Build-6: useEngineEvents counted eight subscriptions [fixed]

After D3.2 removed the instructions channel, the comment above useEngineEvents still said eight.

Fixed: seven.

### Checks

| Check             | Result                                                                                                         |
| ----------------- | -------------------------------------------------------------------------------------------------------------- |
| Design delta      | D3.1 to D3.7 built as answered, D3.8 handed on. Departures are written into the design files, listed in the PR |
| Unrequested edits | Pass: every changed line traces to a design row, a report finding, or a finding above                          |
| New branch tests  | Pass: every design case written, and every new branch reached, per 2-build/2-test-coverage.md                  |
| Leftovers         | Pass: no TODO, debug logging, local path or story number in the diff                                           |
| Report            | Every src/session finding left is a 1-design/08-suppressions.md row, or a .tsx component under D3.8's 60 lines |
| Moved code        | Renames below 100% similarity differ by import lines, the D3.4 groups, or a split the design names             |

### Open questions

- The parent's panel checks against a real vault, plus copying a transcript and cancelling a turn, need Ilya at Obsidian with a microphone; the build did not run them.

### Pre-existing

- session-file-store.test lines 39 and 115 assert against aSnapshot(), a builder in an expected value.
