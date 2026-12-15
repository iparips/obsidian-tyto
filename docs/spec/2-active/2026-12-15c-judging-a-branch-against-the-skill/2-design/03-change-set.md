---
created: 2026-12-15
updated: 2026-12-16
---

# The Change Set

## The Option

```bash
bun run report --base origin/main
```

- The value is a git revision: anything git resolves to a commit, such as a branch like origin/main, a tag or a SHA.
- Bun appends a script's arguments to the end of its command, so they reach the bin, the last command in Tyto's report script. Checked with a scratch package on 2026-12-15: `bun run report --base origin/main` ran `echo first && node -e ... --base origin/main`. Tyto's package.json needs no change.
- RunArguments.parse (Report, new) takes `--base <revision>` and `--base=<revision>`, beside --doctor. --base with no revision, a revision starting with a dash (which git would read as an option), or --base given twice, is a problem; any other argument prints `unknown argument <arg>; the arguments are --doctor and --base <revision>`. Each problem prints and exits 1 before the config loads.
- --doctor with --base prints the diagnosis with the judge switch and the rubric check on, and runs nothing.

## Finding The Merge Base

After the config and setup checks, before outDir is deleted, the bin calls ChangeSet.resolveMergeBase(root, baseRevision), which runs `git merge-base HEAD <revision>` in root.

- A revision git does not know, or one with no history shared with HEAD, gives null. The bin prints `--base <revision>: git finds no merge base with HEAD; fetch it or check its name` and exits 1, writing nothing.
- A git command that fails inside ChangeSet.read throws naming it. The bin's readChangeSet prints `--base <revision>: <message>` and exits 1, before outDir is touched.
- On a pull request, actions/checkout checks out GitHub's merge commit, whose parents are main's tip and the branch. Its merge base with origin/main is main's tip at the merge, even if main has moved since, so the change set is the pull request's files.

## Reading The Changed Files

ChangeSet.read({ root, sourceRoot, baseRevision, mergeBase, isInScopeFn }) runs two commands in root:

| Command                                                                                                                      | Gives                                                       |
| ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| git -c core.quotePath=false diff --no-color --no-ext-diff -M -U3 --src-prefix=a/ --dst-prefix=b/ <mergeBase> -- <sourceRoot> | every tracked change, staged or not, against the merge base |
| git -c core.quotePath=false ls-files --others --exclude-standard -- <sourceRoot>                                             | untracked files git does not ignore                         |

The diff has no second commit, so it compares the merge base with the working tree (D5). The prefixes and flags override any diff config a developer has, so the parse sees one format.

ChangeSet.parseDiff splits the diff at each `diff --git` line:

- A section with `deleted file mode`, or `+++ /dev/null`, leaves the set.
- A section with `new file mode` is added; every other section is modified, a rename included.
- The path is the `+++ b/` line's, or the `rename to` line's for a pure rename, which has no `+++` line; either way a renamed file counts under its new path. A pure rename has no changed lines.
- changedLines are the new-side numbers of the `+` lines in each hunk, counted from the hunk header's `+start`. A modified file whose hunks only delete has none, and the judge skips it.

An untracked file is added, with no diff and every line changed. Each path is kept only if isInScopeFn holds, which the bin builds from ScopeFiles.isInScope (Report) with the settings: under sourceRoot, matching sourceFiles, and matching no excludedFiles. The files sort by path.

## What Narrows

ReportPageWriter.write takes `changeSet`, null without --base, and passes it to ReportInputs.read. ScopeFiles.list gains `onlyPaths`: given, it keeps only those paths. Every category, the tree, the map and the ranking read that scope, so all narrow at once.

- The tools are untouched (D2). Duplication still finds a clone against an unchanged file, and the changed file shows it.
- Coverage, CRAP and change counts come from whole-repo runs, read for the files in scope as today.
- A change set with no file in scope gives an empty tree and an empty ranking; the run still exits 0.

## Where The Base Revision Is Named

| Output        | Line                                                                                                     |
| ------------- | -------------------------------------------------------------------------------------------------------- |
| summary.txt   | `Change set: 4 files changed against origin/main, merge base 1a2b3c4.` after the churn windows           |
| index.html    | status line: `Generated 2026-12-15 · Against origin/main at 1a2b3c4, 4 files`                            |
| priorities.md | `Against origin/main at 1a2b3c4: 4 files changed. Only those files are listed.` after the generated line |

A count of one reads `1 file`. The merge base shows as its first seven characters; judge/findings.json holds it whole. A run without --base prints none of these lines.

PageData.build carries `changeSet: { baseRevision, mergeBase, fileCount }`, or null, into the page data, and StatusLine.create (Report) writes the clause. The model and rubric hash join the same status line, per [06-compliance.md](06-compliance.md).
