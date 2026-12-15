---
created: 2026-12-15
updated: 2026-12-15
---

# Reviews: Build

## Build Review

2026-12-15: self-review, not ready with three findings, all fixed; the build is ready. Test coverage is in [test-coverage/1-index.md](test-coverage/1-index.md).

### Build-1: file-findings.mjs ran 13 lines over the file limit [fixed]

The over-limit ratios took scripts/report-page/file-findings.mjs from 118 code lines, imports excluded, to 133 against 120.

Fixed: the two ratio computations moved to OverLimitRatio (Report Page, new) in over-limit-ratio.mjs, and groupByPath defaults the ratio with a rest spread. The file is at 121, one over, which Ilya accepted.

### Build-2: The design named no shared band order [fixed]

FileRanking and ViolationRanking both sort red, ochre, grey, and 2-design/05-panel.md gave neither a home for that order. The build added Band.compareWorstFirst (Report Page, new) in band.mjs.

Fixed: 2-design/05-panel.md names compareWorstFirst and OverLimitRatio.

### Build-3: A count of one read "1 findings" [fixed]

The design's figure text was "N findings" for every count. FileRanking.describeFindingCount writes "1 finding" for one.

Fixed: 2-design/05-panel.md states the singular.

### Checks

| Check             | Result                                                                                                                                                                                        |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Design delta      | Pass after Build-2 and Build-3. D1 to D9 each traced to code; 2-design/08-references.md's lines held; bun run lint after commit 4's config change reported 41 errors in 18 files, as designed |
| Unrequested edits | Pass. prettier ran on touched files only; the groupByPath rewrite is the ratio's default                                                                                                      |
| New branch tests  | Pass, with the gaps in test-coverage/1-index.md: DetailsPane.createCategory's notRun and notInScope paths                                                                                     |
| Leftovers         | Pass. No TODO, console call, local path or story number in the diff                                                                                                                           |
| Size limits       | file-findings.mjs at 121 code lines, Build-1. page-data.mjs at 120. Every new function within 20 lines and one branch level                                                                   |
| Suite             | bun run test 2875 passed, 1 skipped; bun run lint clean; tsc --noEmit clean                                                                                                                   |

### Open questions

None. Ilya accepted file-findings.mjs at 121 lines on 2026-12-15, one over, rather than splitting code this build did not touch.

### Pre-existing

- DetailsPane (Report Page) had no unit test before this build; its notRun and notInScope paths still have none.
