# Report Page Coverage

Every changed method has a test for its new branch. ReportPageWriter (Report) stays untested, as before.

## ScopeFiles.list (Report)

```text
list(root, config)
  [y] walk sourceRoot, repo-relative paths; [y] a root other than src
  [y] sourceFiles match with dot; [y] .mjs when named; [y] excludedFiles drop .d.ts
  [y] testFiles mark tests
```

## ChangeCounts.read and readWindow (Report)

```text
read: [y] a map per window
readWindow: [y] git log -- sourceRoot in root; [y] null outside a repo
```

## ReportInputs.read and PageData.build (Report)

```text
ReportInputs.read: [y] scope from config; [y] sourceRoot beside it
PageData.build: [y] sourceRoot into the page data
```

## PageHtml.build (Report)

```text
build(data, bundleFile)
  [y] bundle present: inlined; [y] missing: throws naming the build script
```

## FindingWeights (Report, new)

```text
getWeight: [y] configured ESLint rule; [y] unlisted rule 10; [y] untested function 5
           [y] non-ESLint finding ignores the config
describe:  [y] no rules; [y] rules appended in order
```

## PriorityRanking and PrioritiesMarkdown (Report)

```text
rank, score: [y] weights passed through; [i] default weights, by every existing case
render: [y] generated line; [y] no describe-callbacks line; [y] score line with rules
```

## FolderTree, Toolbar and UrlState (Report)

```text
FolderTree.build: [y] rooted at sourceRoot
Toolbar.findNearest: [y] path in tree; [y] folderOnly climbs to the folder; [y] climbs to root.path
UrlState.read: [y] path defaults to data.sourceRoot
```

Gaps: none. The page panes' calls pass data.sourceRoot; [i] through the acceptance run in a browser.
