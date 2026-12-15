---
created: 2026-12-14
updated: 2026-12-15
---

# Decisions: Coverage Gaps Only The Evals Reach

Each asks whether a line no unit test runs gets a test, or a v8 ignore comment saying why. Either lands in C2.

## Decisions

### D5-8: Is node-window.ts left out of coverage? [taken by default: ignore]

node-window.ts is one line that gives Node a window global, since OpenedNoteWait (Engine) times through window. vite.evals.config.mts runs it as a setup file before the eval suite. The unit suite runs in happy-dom, which has a window, and never loads it: 0% line coverage.

Scenario: the user reads reports/priorities.md after this build.

- Ignore: a v8 ignore file comment saying it runs only before the evals, and the file leaves the coverage findings.
- Test: a unit test deletes the window global, imports the file, and asserts window is globalThis, then restores it. It asserts happy-dom's environment back into shape around a line the evals already prove.

| Option | Cost                                                             |
| ------ | ---------------------------------------------------------------- |
| Ignore | One comment; a later line added to the file is ignored with it   |
| Test   | A test that mutates the global environment its neighbours run in |

Recommend ignoring: the Evals workflow fails at once if the line breaks, which no unit test would add to.

Unanswered when C2 was built, so it took the recommendation: a v8 ignore file comment, and the file leaves coverage.

### D5-9: Is GitState's real git call left out of coverage? [taken by default: ignore]

GitState.read (Evals) names the commit a suite run tested. In Actions it reads GITHUB_SHA; on a laptop it calls runGit, which runs git rev-parse and git status through execFileSync. Its tests pass a scripted git, so runGit itself never runs, and in CI the evals never reach it either.

Scenario: someone runs the evals on a laptop and the results folder is named for the wrong commit.

- Ignore: a v8 ignore next comment on runGit saying tests script git and Actions sets GITHUB_SHA. The scripted tests still pin the arguments git is given.
- Test against real git: a unit test calls GitState.read with an empty env and asserts a seven-character commit. It runs a git process from the unit suite and depends on the checkout being a repository.

| Option        | Cost                                                                 |
| ------------- | -------------------------------------------------------------------- |
| Ignore        | One comment; a broken git invocation shows only on a laptop eval run |
| Real-git test | A process per test run; fails in any copy of the source without .git |

Recommend ignoring: the arguments are already tested, and the line holds no logic of its own.

Unanswered when C2 was built, so it took the recommendation: a v8 ignore next comment above runGit.
