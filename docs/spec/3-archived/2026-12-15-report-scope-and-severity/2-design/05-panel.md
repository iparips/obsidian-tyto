---
created: 2026-12-15
updated: 2026-12-15
---

# Panel

Two pure classes under scripts/report-page/page rank what the panel shows; DetailsPane draws their output. Both read Band (scripts/report-page/band.mjs), which the page bundle already reaches, as CoverageSection reaches CoverageSummary. Band gains compareWorstFirst, a sort comparator putting red before ochre before grey, which both share.

## What Worst Means

A file's order within a folder, per category. Ties fall through left to right, and path breaks the last.

| Category                    | 1st: band | 2nd: figure, highest first | 3rd          |
| --------------------------- | --------- | -------------------------- | ------------ |
| Complexity and coverage     | file band | findings                   | highest CRAP |
| Duplication, Unused, ESLint | file band | findings                   | -            |
| Security                    | file band | findings                   | -            |
| Hotspots                    | file band | fallow's score             | -            |
| Changes                     | file band | commits in the window      | -            |

The figure is the cell's value in every row, so one rule serves all seven: band, then cell value, then highest CRAP where the category is complexity.

A finding group's order within a file, per D8. A group is the findings sharing a group, which is the ESLint rule, the clone group, the unused kind, the security severity or the health finding kind.

1. The group's band, the band that group alone sets in the file.
2. Security only: the tool's severity, critical, high, medium, low.
3. The group's size, largest first.
4. The group's largest over-limit ratio. A finding without a numeric limit counts as 0.
5. The group's name.

Within a group, findings run by over-limit ratio, highest first, then by line.

## A Group's Own Band

| Category                    | Band of a group                                  |
| --------------------------- | ------------------------------------------------ |
| Complexity and coverage     | high: any health finding is at a limit           |
| Security                    | Band.ofSecurity of its one severity              |
| Duplication, Unused, ESLint | Band.ofValue of the category at the group's size |
| Hotspots                    | the file's band: a file has one hotspot finding  |

So 3 max-lines-per-function warnings read ochre, since 3 alone pass ESLint's 2, and a lone naming warning reads grey, since it alone would colour nothing.

## How Far Past The Limit

FileFindings (scripts/report-page/file-findings.mjs) gives every finding an overLimitRatio: its value over its limit, or null. OverLimitRatio (scripts/report-page/over-limit-ratio.mjs, new) computes it for health findings and ESLint messages, so file-findings.mjs stays near the file limit.

- fromHealth: the largest of value over limit across the limits the finding exceeded; a large function's line_count over the size limit.
- fromEslint: parsed from the message, whose number and "Maximum allowed is N" every limit rule writes, such as "has a complexity of 12. Maximum allowed is 10."; null for a message without them.
- Every other reader: null. groupByPath carries the field, defaulting to null.

## New Interfaces

scripts/report-page/page/file-ranking.mjs (new): a folder's files worst first, each with the figures that set its colour.

```javascript
// RankedFile: { file, cell, figures: [{ text, band }] }. A figure's band is the one it alone
// gives the file, when that equals the file's band; otherwise 'none', drawn plain.
export class FileRanking {
  // Leaves out a file with a grey band, no findings and no commits.
  static rank(files, category, window) // RankedFile[]
}
```

Figures per category: complexity gives "N findings", "1 finding" for one, and, where the file has a CRAP, "highest CRAP X"; hotspots "score X"; changes "N commits in the window"; the rest "N findings". The findings figure alone gives Band.ofComplexity(N, null) for complexity and the cell's band elsewhere; highest CRAP alone gives Band.ofComplexity(0, X).

scripts/report-page/page/violation-ranking.mjs (new): a file's findings for one category worst first, each with its group's band.

```javascript
// RankedFinding: { finding, band }. Groups stay contiguous, so the panel lists them as today.
export class ViolationRanking {
  static rank(findings, category, fileBand) // RankedFinding[]
}
```

scripts/report-page/page/folder-tree.mjs (existing), method moved from DetailsPane beside getFileCell, which reads the windowed shape the same way.

```javascript
static listFindings(file, category, window) // the category's findings, the window's for a windowed one
```

## DetailsPane Draws The Ranking

scripts/report-page/page/details-pane.mjs, existing methods changed:

- createCategory calls FileRanking.rank, and gives the h2 the class "tint BAND", BAND being the first entry's band or none. Nothing found shows when the ranking is empty.
- createFileFindings becomes createFileEntry(rankedFile, category, view): an h3 with class "tint BAND" holding the path button, then one span "figure tint BAND" per figure, comma-joined.
- Its list items come from ViolationRanking.rank. Changes has no findings, so its entry is the heading alone, the commit count being its figure.
- sortByGroup goes, replaced by ViolationRanking. listFindings moves to FolderTree, unchanged, since FileRanking needs it too and cannot import DetailsPane.
- createFindingItem takes a RankedFinding, and gives the group span the class "tint BAND".

page.css gains two rules, so a tinted heading or figure takes the map's colour: #details .tint.moderate and #details .tint.high, coloured by --band-moderate and --band-high. A tint of none adds nothing.
