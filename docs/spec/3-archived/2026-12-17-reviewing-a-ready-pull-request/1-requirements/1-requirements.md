---
created: 2026-12-17
updated: 2026-12-17
---

# Reviewing A Ready Pull Request: Requirements

## Motivation

Ilya has no easy way to see, on a pull request, where its code breaks the coding guidelines. The only check that runs there is the judge: the step of the code health report that sends each changed file to Claude with the code-generation skill as its rules. Its findings go into priorities.md on the run's summary page, two clicks away from the code, and they never fail a check. A pull request can be merged with all of them unread.

Ilya wants the findings as comments on the lines they are about, and wants to choose which ones Claude fixes.

## In Scope

### The Review

- It starts when a pull request becomes ready: marked ready for review, or opened without being a draft. It must start when claude[bot] is the one marking it ready, as the Build issue agent does.
- It runs once each time that happens, and not on later pushes (D3). Turning the pull request back to a draft and marking it ready again runs it again.
- The Claude GitHub app runs it (D1), reading the pull request's whole change against the guidelines D4 settles.
- Each issue is one comment on the changed line it is about. It names the rule, says what is wrong there, and proposes the fix.
- A review that finds nothing says so in one comment, so silence never reads as a pass.
- It does not repeat a finding the spec's build review file already records as rejected, where the pull request carries a spec.
- It only comments. It cannot push, approve, request changes or merge, and its comments do not block a merge.
- A review that could not run shows as a failed check.
- It runs only for branches in this repo. A fork's pull request gets no secrets, so it is skipped rather than failed.

### Asking For A Fix

- Ilya asks for a fix in either of two ways (D2): an @claude reply under a review comment, which fixes that one, or an @claude comment in the pull request's main conversation, which can name several. Claude answers where it was asked.
- Nobody else's comment starts a fix, and neither does the review's own.
- The Build issue workflow handles the request. Its prompt gains this case: fix only what the comment asks, pass the gate, push, and reply saying what changed.
- That run passes without loading the sdd skill. Today the workflow fails any run that did not load it, so the run that fixed the judge's findings on pull request 16 shows as failed although its fix was pushed.

### Docs

- docs/developer/3-code-health-report.md and CONTRIBUTING.md § Code Review say what reviews a pull request and how to ask for a fix.

## Out Of Scope

- Reviewing work committed straight to main. A spec's build review already checks it against the same guidelines before it is pushed.
- Failing a check on findings. A model's findings are sometimes wrong, and Ilya decides on each.

## Decisions

See [decisions/1-index.md](decisions/1-index.md).

## References

### Task

- .github/workflows/build-issue.yml - open first: the trigger conditions a fix request has to meet, the agent's prompt, and the step that fails a run without sdd
- .github/workflows/build.yml - the report job, which runs the judge on each pull request that is not a draft
- scripts/code-health-report/judge/ - the judge, for what it already checks and the rules it skips

### Project

- [ADR 1](../../../../developer/architecture/ADRs/2026-12-16a-ci-agent-without-permission-checks.md) - open before changing who or what can start a run: it lists the limits the CI agent's safety rests on

### Architecture

- [The action's security notes](https://github.com/anthropics/claude-code-action/blob/main/docs/security.md) - open when writing the trigger: how the action treats a run started by a bot, and a pull request a bot opened
