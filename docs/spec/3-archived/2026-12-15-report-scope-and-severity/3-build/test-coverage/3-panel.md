---
created: 2026-12-15
updated: 2026-12-15
---

# Panel

## FileFindings And OverLimitRatio (Report Page)

```text
fromHealth over a limit: OverLimitRatio.ofHealthFinding
  [y] largest of value over limit across exceeded names
  [y] unknown exceeded: null
fromHealth large function
  [y] line_count over size limit
fromEslint: OverLimitRatio.ofEslintMessage
  [y] value and maximum in message: their ratio
  [y] neither: null
groupByPath
  [y] every other reader's findings carry null
```

- file-findings.test.mjs: the four new ratio cases, and every existing expected finding with its overLimitRatio.

Gaps: none.

## FileRanking (Report Page, new)

### rank

```text
keep entry when
  [y] band above none
  [y] findings present
  [y] commits under Changes
  [y] else dropped
sort by
  [y] band, worst first
  [y] cell value, highest first
  [y] highest CRAP, complexity only
  [y] path
figures
  [y] complexity: count, tinted when it alone gives the band
  [y] complexity: highest CRAP, tinted when it alone gives the band
  [y] complexity: no CRAP figure without CRAP
  [y] hotspots: score
  [y] changes: commits in the window
  [y] other: count in the file band
```

- file-ranking.test.mjs: all fourteen cases.

Gaps: none.

## ViolationRanking (Report Page, new)

### rank

```text
group band
  [y] complexity: high
  [y] security: Band.ofSecurity of its severity
  [y] hotspots: the file band
  [y] else Band.ofValue at the group size
sort groups by
  [y] band
  [y] severity, security only
  [y] size
  [y] largest ratio
  [y] name
within a group
  [y] ratio, null as 0, then line
```

- violation-ranking.test.mjs: all eight cases.

Gaps: none.

## DetailsPane (Report Page)

### createCategory

```text
  [y] heading tinted by the first ranked file's band
  [y] ranked entries drawn worst first
  [y] nothing ranked: Nothing found
  [n] notRun and notInScope returns
```

### createFileEntry and createFindingItem

```text
  [y] heading tinted by the file band, one tinted span per figure
  [y] Changes: heading alone, no list
  [i] other categories: list from ViolationRanking.rank
  [y] group span tinted by its group band
```

- details-pane.test.mjs: all six cases.

Gaps: createCategory's notRun and notInScope paths, as in [1-index.md](1-index.md).
