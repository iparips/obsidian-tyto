---
created: 2026-12-15
updated: 2026-12-15
---

# Arguments And Change Set

Test files in runner/tests, both new: run-arguments.test.mjs and change-set.test.mjs.

## RunArguments

### parse

```text
each arg: --doctor sets doctor; --base takes the next arg, --base=<revision> its own value
--base with no revision, a dashed one, or a second --base: a problem; any other arg: unknown argument problem
```

```text
no arguments
  returns doctor false, baseRevision null, no problems
--base origin/main
  returns baseRevision origin/main
--base=origin/main with --doctor
  returns both
--base as the last argument
  returns a problem naming --base's missing revision
--base followed by --doctor
  returns the missing-revision problem, and doctor true
--base given twice
  returns a problem
--verbose
  returns the unknown-argument problem naming both arguments
```

## ChangeSet

### resolveMergeBase

```text
git merge-base HEAD <revision> in root; its output trimmed, or null on a non-zero exit
```

```text
a branch two commits past main
  returns main's commit
a revision that does not exist
  returns null
```

### read

```text
diff against mergeBase over sourceRoot, plus untracked files; keep paths isInScopeFn holds; sort by path
```

```text
a temporary repo with main and a branch
  a committed change
    lists the file as modified, with its changed lines
  an uncommitted change to a committed file
    lists it, so the working tree counts
  an untracked file git does not ignore
    lists it as added, with null diff and changed lines
  an ignored file
    leaves it out
  a file outside sourceRoot, or one isInScopeFn rejects
    leaves it out
```

### parseDiff

```text
split at diff --git; skip a deleted section; new file mode is added, else modified; path from +++ b/, else rename to
```

```text
a modified section
  returns the path, modified, and its section as diff
a new file
  returns it as added
a deleted file
  leaves it out
a rename with an edit
  returns the new path, modified
a pure rename, with no +++ line and no hunk
  returns the new path, modified, with no changed lines
```

### parseChangedLines

```text
for each hunk, count new-side lines from +start; + lines are changed, context advances, - lines do not
```

```text
a hunk adding two lines after three of context at +10
  returns 13 and 14
two hunks
  returns the lines of both, in order
a hunk that only deletes
  returns none
```
