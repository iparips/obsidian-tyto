---
created: 2026-12-14
updated: 2026-12-14
---

# Unit Tests: The Page Side

scripts/report-page/page/tests/. FileEntry fixtures come from a builder, aFileEntry, in page/tests/page-fixtures.mjs (new).

## FolderTree

### build

```text
pseudocode
  keep the files the scope takes: source, test or all
  nest each under its folders from src down
  a folder's size is the sum of its files' lines
```

```text
nests src/alpha/beta/one.ts under src, alpha and beta
leaves out test files, and a folder left empty, in the source scope
keeps only test files in the test scope
keeps every file in the all scope
a folder's size sums every file beneath it
```

### getCell

```text
pseudocode
  a file: its cell, by window when the category is windowed
  a folder: skip not-in-scope cells; any not-run makes it not run
  sum or highest by the category's folder rule; band is none, since folders are not coloured
```

```text
a file returns its own cell for the chosen window
a sum category adds its files' values
a highest category takes the largest
a not-run cell beneath makes the folder not run
a folder whose cells are all not in scope is not in scope
not-in-scope cells beside counted ones are skipped
```

### listFolders

```text
lists the folder and every folder beneath it
```

### find

```text
finds a folder and a file by path
returns null for a path not in the tree
```

## TreemapLayout.layOut

```text
pseudocode
  folder rect less a 16px header and 2px padding
  children sorted by size, largest first
  squarify: add to the row while the worst aspect ratio improves, then lay the row on the short side
  recurse into each child folder
```

```text
a folder of one file fills the folder's inner rect
file areas are proportional to their lines
no box lies outside its parent's inner rect
no two siblings overlap
a square rect of four equal files gives four squares
a rect too small for the header lays out its files with zero height, not negative
```

## PageStateRepository

```text
update merges the change and keeps the rest
every subscriber hears each update with the new state
get returns the state after the last update, asserted inside the update test, since it is the same branch
toggleExpanded
  closes an open folder
  opens a closed folder
select
  selects and zooms into a folder, opening it and its ancestors
  selects a file and opens its ancestors, leaving zoom
```

## UrlState

```text
read
  reads every choice and the path
  reads hatchBy none as no hatching
  drops values the page does not know
write
  writes no hatching as none, with slashes in the path left literal
```

## TreemapLayout.inset

```text
shrinks a rect by the same amount on every side
```
