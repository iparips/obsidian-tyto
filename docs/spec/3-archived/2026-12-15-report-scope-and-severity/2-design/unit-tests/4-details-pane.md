---
created: 2026-12-15
updated: 2026-12-15
---

# DetailsPane

scripts/report-page/page/tests/details-pane.test.mjs (new). The suite's happy-dom environment gives the page's Dom a document. Each case calls the method on a folder or file node from FolderTree.build over aFileEntry fixtures, with a category from CATEGORIES, complexity unless the case names another. The view holds data with empty inputs, state with window week, and a stateRepository whose select is a vi.fn() stub. The orders themselves are FileRanking's and ViolationRanking's tests; these assert only that the pane draws what they return.

## DetailsPane.createCategory

```javascript
ranked = FileRanking.rank(files, category, window)
heading class: `tint ${ranked[0]?.cell.band ?? 'none'}`
notRun and notInScope: as today
ranked empty -> Nothing found
else ranked.flatMap(createFileEntry)
```

```text
a folder holding a red and an ochre file
  draws the heading in the red tint
  draws the red file's entry first
a file with no band and no findings
  draws the heading plain and notes Nothing found
```

## DetailsPane.createFileEntry

Replaces createFileFindings.

```javascript
h3 class `tint ${cell.band}`: path button, then a span `figure tint ${figure.band}` per figure
ul of createFindingItem over ViolationRanking.rank(listFindings(...), category, cell.band)
no ul for Changes
```

```text
an ochre file with no findings and CRAP 12.7
  draws its heading ochre, with highest CRAP 12.7 tinted ochre and the count plain
a file with commits, under the changes category
  draws the heading and figure, with no list
```

## DetailsPane.createFindingItem

```javascript
group span class `finding-group tint ${ranked.band}`; line, title and message as today
```

```text
a finding whose group sets moderate
  draws its group in the moderate tint
```
