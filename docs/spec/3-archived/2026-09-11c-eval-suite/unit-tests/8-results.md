---
created: 2026-12-05
updated: 2026-12-05
---

# Unit Tests: The Results Folder

## RunLog

### build

```text
heading: case id, run number of runs, outcome; under it the commit, uncommitted changes and model
then sections Test intent, Rationale, Given, When, Then, Vault diff and Transcript
```

```text
a failed run lays out every section, Then as a Pass table with broken assertions first
an errored run names the provider failure in place of the table
a printed log says the transcript was not kept
the vault diff is a diff fence of the run's patch
```

## GivenSection

### build

```text
a case setting nothing else gives its date, target and open mode
each command, scripted answer, editor text and overlay note the case sets adds its line or fence
```

## SuiteRunReader

### read

```text
suite run: commit is seven characters of GITHUB_SHA when set, else git rev-parse --short=7 HEAD; uncommitted from git status --porcelain, false in Actions
```

```text
GITHUB_SHA unset: the commit comes from git
a working tree with changes under src or evals sets uncommittedChanges
GITHUB_SHA set: its first seven characters are the commit, and uncommittedChanges is false
```

## ResultsFolder

### create

```text
the folder name carries the start time, the commit and the model, and -dirty for uncommitted changes
```

### reportCase

```text
each failed or errored run writes run-<n>.md and run-<n>-transcript.md under <group>/<case id>
a passing run writes nothing
the transcript file is the run's transcript byte for byte
```

### reportSuite

```text
results.json opens with the run block: commit, uncommitted changes, provider, model, plugin version, start and finish; judge model joins it in group 11
then each group with its title, counts and cases, each with its tally and issue
each failed run lists its broken assertions and the relative paths of its log and transcript
no file in the folder holds the API key the run was built with
```

Each test writes to a temporary folder, never to evals/results.

## ConsoleReporter

```text
prints the log of each failed run only, and has no results path
```

## SuiteSummary

### build

```text
groups in EVAL_GROUP_ORDER, an unlisted group after them alphabetically, each titled from its folder in sentence case, with passed over cases
a line per case: verdict, passes over completed runs, the issue when it failed
an errored case shows the errored count in place of a pass rate
```
