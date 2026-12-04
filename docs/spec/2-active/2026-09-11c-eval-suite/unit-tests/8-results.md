---
created: 2026-12-05
updated: 2026-12-05
---

# Unit Tests: The Results Folder

## RunLog

### build

```text
heading: case id, run number of runs, outcome; under it the commit, uncommitted changes and model
description, then the assertion table with broken assertions first, then the transcript link and the vault diff
```

```text
a failed run lists every assertion, broken ones first, each with expected and actual
an errored run names the provider failure in place of the table
the vault diff is a diff fence of the run's patch
a run that changed nothing says so in place of the diff
```

## ResultsFolder

### create

```text
suite run: commit is seven characters of GITHUB_SHA when set, else git rev-parse --short=7 HEAD; uncommitted from git status --porcelain, false in Actions
folder: evals/results/<timestamp>-<commit>[-dirty]-<model>
```

```text
the folder name carries the commit and the model
a working tree with changes under src or evals adds -dirty and sets uncommittedChanges
GITHUB_SHA set: its first seven characters are the commit, and uncommittedChanges is false
```

### writeCaseLogs

```text
each failed or errored run writes run-<n>.md and run-<n>-transcript.md under <group>/<case id>
a passing run writes nothing
the transcript file is the run's transcript byte for byte
```

### writeResults

```text
results.json opens with the run block: commit, uncommitted changes, provider, model, judge model, plugin version, start and finish
then each group with its title, counts and cases, each with its tally and issue
each failed run lists its broken assertions and the relative paths of its log and transcript
no file in the folder holds the API key the run was built with
```

Each test writes to a temporary folder, never to evals/results.

## SuiteSummary

### build

```text
groups in EVAL_GROUP_ORDER, an unlisted group after them alphabetically, each titled from its folder in sentence case, with passed over cases
a line per case: verdict, passes over completed runs, the issue when it failed
an errored case shows the errored count in place of a pass rate
```
