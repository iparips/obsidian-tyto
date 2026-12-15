---
created: 2026-12-15
updated: 2026-12-15
---

# Acceptance Criteria: Judging A Branch Against The Skill

## Setup

- A branch off main with a few commits touching three to five files in src, one of them a new file
- origin/main fetched
- Claude Code installed and signed in, and the code-generation skill's folder available to the run

### The change set narrows the report

```gherkin
Given the branch above
When  the developer runs bun run report with origin/main as the base
Then  the page's tree lists only the files the branch changed
And   a new file not yet added to git is listed with them
And   summary.txt names origin/main, the merge-base commit and the file count
```

### A planted breach is found

```gherkin
Given a commit on the branch adding a method named fileNames that returns a list
When  the developer runs the report against origin/main
Then  the Conformance category flags that file
And   the finding names the Naming rule and the line of fileNames
```

If it misses, read the judge's log for the prompt it sent before blaming the model: a rubric with the naming section missing explains it.

### Untouched lines are not the branch's

```gherkin
Given a changed file whose untouched lines already break a naming rule
When  the developer runs the report against origin/main
Then  no judged finding points at an untouched line
```

### The judgements hold up

```gherkin
Given a report against origin/main with ten or more judged findings
When  the developer reads each finding against the code
Then  at least eight in ten are breaches they agree with
```

A lower rate is a rubric or prompt problem to fix before the judge is relied on, not a pass with caveats.

### A pull request gets the same report in CI

```gherkin
Given the branch above pushed, with a pull request open against main
When  the Build workflow's report job finishes
Then  the run's summary page lists only the pull request's files
And   at least four in five of its judged findings match a local run on the same commit by file and rule
```

If the judge shows as failed, check the job's log for the secret and the skill path before the prompt. If the match rate is low, check the local run shut out CLAUDE.md and the installed skills before blaming the model.

### The whole-codebase report is unchanged

```gherkin
Given main checked out
When  the developer runs bun run report with no base
Then  every category but Conformance matches a run from before this change
And   Conformance and the judge show as off
```
