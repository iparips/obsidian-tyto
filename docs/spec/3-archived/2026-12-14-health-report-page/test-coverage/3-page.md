---
created: 2026-12-14
updated: 2026-12-14
---

# Page Side

Tests sit in scripts/report-page/page/tests/. Markers are in [1-index.md](1-index.md).

## FolderTree (Page, new)

```text
build(files, scope)
  [y] source, test and all scopes each keep their files
  [y] nest each file under its folders, dropping empty ones
  [y] a folder's size sums its children
getCell(node, category, window)
  [y] a file: its cell, by window when windowed
  [y] any notRun beneath: notRun
  [y] no counted cell: notInScope
  [y] sum, or highest, band none
  [y] notInScope cells beside counted ones are skipped
find(root, path)
  [y] found: the folder or file
  [y] not found: null
listFiles, getSize, isFolder
  [i] through build and getCell
```

- folder-tree.test.mjs: twelve tests.

## TreemapLayout (Page, new)

```text
layOut(folder, rect)
  [y] the frame, then children largest first in the inner rect
  [y] a child folder recurses
squarify
  [y] zero area: every child at zero height
  [y] add to the row while the worst ratio improves, else lay it and start another
placeRow
  [y] a wide rect lays a column, a tall one a row
```

- treemap-layout.test.mjs: six tests, including four equal files giving four 50px squares, which pins both placeRow directions.

## PageStateRepository (Page, new)

```text
update: [y] merge, then tell every subscriber
select(path, isFolder)
  [y] a folder: selected, zoom and it with its ancestors opened
  [y] a file: selected and its ancestors opened, zoom kept
toggleExpanded(path)
  [y] open: close it
  [y] closed: open it
```

- page-state-repository.test.mjs: six tests.

## UrlState (Page, new)

```text
read(search, data)
  [y] every choice and the path
  [y] hatchBy none
  [y] unknown values dropped
write(state)
  [y] none for no hatching, literal slashes
```

- url-state.test.mjs: four tests. Gaps: mount and restore touch history and were checked in Chrome: load from an address, click, back twice, forward.

## The Panes (Page, new)

Toolbar, TreePane, MapPane, DetailsPane, CoverageSection, SizeSection, PaneDividers and main.mjs touch the DOM and have no unit test. Each acceptance check exercised them in Chrome on 2026-12-14:

- Toolbar: colour, hatch and window choices, the legend, the test toggle moving selection and zoom up.
- TreePane: expand by arrow only, select by row, sort by value.
- MapPane: zoom, breadcrumb, sparse and dense hatching counts matching the data.
- DetailsPane, CoverageSection and SizeSection: findings by file and rule, not-run and not-in-scope notes, a file's and a folder's coverage with its link, and size. src/engine/turn's own files summed to vitest's folder page exactly.
- PaneDividers: a drag resizes both columns and the map redraws.

Gaps: Toolbar.findNearest walks up a path and has real branching; a unit test would be cheap if it grows.
