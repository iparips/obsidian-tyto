---
created: 2026-12-09
updated: 2026-12-09
---

# Self-review: Searching By Date

Verdict: ready to push. Commits 656bd49 to the self-review fixes on main.

## Findings

None open. The four found are fixed.

### Fixed

- A from alone, later than today, was refused as later than a to the model never sent. DailyNoteSpan.of (Search) now names today as the bound.
- A span grep dated each admitted path twice: once to admit it, once to ask whether its year was assumed. GrepRequest.selectAdmitted (Search) now asks DailyNoteSpan.findDatedIn once and reads both answers off the dates, in AdmittedPaths (Search, new). GrepRequest.admits is back to the two narrowings it applied before this change.
- The weekday rule tried years up to 28 ahead, where the design stops at 27. NoteYearRule (Search) now drops the last forward year. No date changes, since a year 28 back shares its weekday and is tried first.
- Dating a path that was no daily note tried all 57 candidate years, and the year loop parsed every candidate before finding one. 5,000 undated paths took 1.5 s per span grep. A shape parse first and a lazy find bring it to 40 ms; 1,000 dated paths went from 647 ms to 55 ms. Commit 0344645.

## Checks

| Check             | Result                                                                                                                                                                                                                      |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Design delta      | Four deltas, each corrected in the spec: resolve stays synchronous; the to-alone scope reads "any day up to"; the span grep tests sit in harness-tools-grep-span.test.ts; ObsidianMoment (Search) holds the one moment cast |
| Design delta      | Not in the spec: FakeVault (testUtils) gains configReads, and aDailyNoteSpan joins builders.ts. Both are test-only                                                                                                          |
| Unrequested edits | eslint.config.mjs allows the moment import in the mock and moment in package.json; .gitignore keeps core-plugins.json as a fixture. Each was needed for verify or for the eval vault to carry the file                      |
| Unrequested edits | Prettier reformatting committed apart, as 8642bd5                                                                                                                                                                           |
| New branch tests  | Every new branch has a test; gaps are listed in [test-coverage/1-index.md](test-coverage/1-index.md)                                                                                                                        |
| Leftovers         | No TODOs, debug logging, local paths or story numbers in the diff                                                                                                                                                           |
| Release-3 fixture | release-3-prompt.txt unchanged; its test passes                                                                                                                                                                             |
| Size limits       | New files are under 120 lines and their functions under 20. FakeVault, builders.ts, TurnRunnerFactory and the obsidian mock were over before and grow, as the design's out-of-scope list allows                             |
| Eval run          | questions-about-my-notes, 5 runs each: 25 of 25 pass. challenges-last-month median 4 model calls, 6 tool calls and 39,963 prompt tokens, against 6, 11 and 64,219 at 691a748. Every run greps with from and to              |

## Open questions

- The real-vault and phone checks in 4-acceptance-criteria.md need Ilya's vault and phone, and have not been run.

## Pre-existing

- None found on the lines this change touches.
