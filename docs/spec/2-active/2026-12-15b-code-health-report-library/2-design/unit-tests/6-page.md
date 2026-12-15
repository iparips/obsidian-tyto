---
created: 2026-12-15
updated: 2026-12-15
---

# Page

Test files in scripts/code-health-report/report-page/page/tests, moved from scripts/report-page/page/tests. page-fixtures.mjs builds file entries only, so it does not change.

## FolderTree.build

```text
return buildFolder(sourceRoot, files.filter(SCOPES[scope]))
```

Existing cases pass 'src' as the third argument, here and in treemap-layout.test.mjs and details-pane.test.mjs.

```text
a source root of lib
  roots the tree at lib, holding lib/alpha/one.ts under alpha
```

## Toolbar.findNearest

```text
node found, and a folder if folderOnly: path
path is root.path: root.path
else recurse on the parent path
```

No test file covers Toolbar today; toolbar.test.mjs is new, with these cases only.

```text
a path in the tree
  returns it
a file asked for with folderOnly
  returns its folder
a path missing from a tree rooted at lib
  climbs to lib
```

## UrlState.read

```text
path: params.get('path') ?? data.sourceRoot
```

```text
an address with no path, for page data rooted at lib
  reads the path as lib
```

url-state.test.mjs's shared data literal gains `sourceRoot: 'src'`, so the existing "drops values the page does not know" case keeps expecting src.
