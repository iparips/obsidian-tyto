---
created: 2026-12-15
updated: 2026-12-15
---

# Report Page

Test files in scripts/code-health-report/report-page/tests, moved from scripts/report-page/tests and changed in place.

## ScopeFiles.list

```text
walk config.sourceRoot; keep paths matching sourceFiles (dot) and no excludedFiles (dot); mark testFiles
```

Existing cases pass `{ sourceRoot: 'src', sourceFiles, excludedFiles, testFiles }` from DEFAULT_SETTINGS in place of the bare test globs.

```text
a source root other than src
  lists files under it with repo-relative paths, and nothing under src
sourceFiles naming .mjs
  lists an .mjs file and leaves .ts out
```

## ChangeCounts.read

```text
map each window to readWindow(since, sourceRoot, root)
```

```text
two windows, in a temporary repo with one commit under lib
  returns a count map per window, each holding the lib file
```

## ChangeCounts.readWindow

```text
git log ... -- sourceRoot, run with cwd root; null when git fails
```

```text
a temporary repo with one commit under lib and one under src
  counts only the lib commit, for sourceRoot lib
a folder that is not a git repo
  returns null
```

Run in a temporary folder with git init, and user.name and user.email passed by -c to each commit.

## ReportInputs.read

```text
returns scope from ScopeFiles.list(root, config), and sourceRoot from config
```

```text
returns the config's sourceRoot beside the scope
```

Its existing config literal `{ testFiles: [] }` becomes DEFAULT_SETTINGS with testFiles [].

## PageData.build

```text
returns sourceRoot from inputs.sourceRoot
```

```text
carries the inputs' sourceRoot into the page data
```

## PageHtml.build

```text
read bundleFile, or throw naming the build script; escape and render as today
```

```text
a bundle file present
  inlines its text in the script tag
a bundle file missing
  throws naming the build script
```

Each writes its bundle to a temporary folder and passes the path.
