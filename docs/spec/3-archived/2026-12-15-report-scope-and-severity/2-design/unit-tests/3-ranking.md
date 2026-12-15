---
created: 2026-12-15
updated: 2026-12-15
---

# Ranking

## FileFindings.fromHealth

scripts/report-page/tests/file-findings.test.mjs. Existing expected findings gain overLimitRatio.

```javascript
over a limit: overLimitRatio = max over EXCEEDED_LIMITS[exceeded] of finding[name] / limits[name]
large function: overLimitRatio = line_count / limits.size
an exceeded value EXCEEDED_LIMITS does not know: null
```

```text
a finding over cyclomatic and cognitive limits
  takes the larger of the two ratios
a large function
  takes its line count over the size limit
an exceeded value the list does not know, such as file_lines
  has no ratio
```

## FileFindings.fromEslint

scripts/report-page/tests/file-findings.test.mjs.

```javascript
match = message.match(/(\d+)\)?\. Maximum allowed is (\d+)/)
overLimitRatio = match ? Number(match[1]) / Number(match[2]) : null
```

```text
a message naming its value and its maximum, such as too many lines (25). Maximum allowed is 20.
  gives the ratio 1.25
a message with no maximum, such as Prefer map or forEach.
  has no ratio
```

## FileFindings.groupByPath

Through the readers above: every other reader's findings carry overLimitRatio null, asserted in their existing cases.

## FileRanking.rank

scripts/report-page/page/tests/file-ranking.test.mjs (new).

```javascript
rank(files, category, window):
  entries = files.map(file -> { file, cell: FolderTree.getFileCell, figures })
  findings = FolderTree.listFindings(file, category, window)
  keep entries with band != none, or findings, or a cell value for changes
  sort by BAND_ORDER desc, cell.value desc, complexity ? (crap?.max ?? 0) desc : 0, path asc
```

```text
orders files
  puts a red file before an ochre one with a higher figure
  puts the higher figure first within a band
  breaks a complexity tie on findings by highest CRAP
  breaks a remaining tie by path
chooses which files to list
  leaves out a grey file with no findings
  keeps a grey file with a finding
  keeps a grey file with commits for Changes
gives complexity figures
  tints highest CRAP when CRAP alone gives the file's band
  leaves highest CRAP plain when a finding set the band
  tints the findings count when a finding set the band
  leaves out highest CRAP for a file with no CRAP
gives another category's figure
  tints the count in the file's band
  leaves it plain for a grey file
```

## ViolationRanking.rank

scripts/report-page/page/tests/violation-ranking.test.mjs (new).

```javascript
rank(findings, category, fileBand):
  groups = findings grouped by group
  band of a group: complexity high; security Band.ofSecurity([group]);
    hotspots fileBand; else Band.ofValue(category, group size)
  sort groups by band, security severity, size desc, largest ratio desc, name
  within a group: ratio desc, null as 0, then line
  return each finding with its group's band
```

```text
an ESLint file
  gives a group of 2 the moderate band and a lone warning none
  puts the larger group first within a band
  breaks a size tie by the group's largest ratio
  breaks a remaining tie by rule name
  orders a group's findings by ratio, then line
a security file
  puts a critical finding before a high one, and medium before low
a complexity file
  gives every group the high band
a hotspots file
  gives its finding the file's band
```
