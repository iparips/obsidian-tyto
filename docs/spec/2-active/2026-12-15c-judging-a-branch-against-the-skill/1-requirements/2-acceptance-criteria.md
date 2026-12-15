---
created: 2026-12-15
updated: 2026-12-15
---

# Acceptance Criteria: Judging A Branch Against The Skill

## Setup

- A branch off main with a few commits touching three to five files in src, one of them a new file
- origin/main fetched
- Claude Code installed and signed in, and CODE_HEALTH_RUBRIC_DIR exported, naming agent-config's skills/code-generation
- For the CI checks: a CLAUDE_CODE_OAUTH_TOKEN repo secret, made with claude setup-token

### The setup token signs in the judge

```gherkin
Given a token printed by claude setup-token
When  the developer runs, from an empty folder,
      echo 'Reply OK.' | CLAUDE_CODE_OAUTH_TOKEN=<token> claude -p --safe-mode --setting-sources '' --strict-mcp-config --tools '' --output-format json
Then  the result is OK, and is_error is false
```

The token outranks a keychain login, so a signed-in machine still tests the token. A 401 here means the token cannot sign in claude -p: switch the CI secret to ANTHROPIC_API_KEY, per D1, before the CI check below.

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
Then  the Coding Guidelines Compliance category flags that file
And   the finding names the Naming rule and the line of fileNames
```

If it misses, read the judge's log for the prompt it sent before blaming the model: a rubric with the naming section missing explains it.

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

If the judge shows as failed, check the job's log for the secret and the skill path before the prompt. If the match rate is low, compare each file's context tokens in the two runs' logs/judge.log before blaming the model: the two should differ by under 150. A gap of hundreds or more means one run loaded context the other did not, such as a settings file or a CLAUDE.md; the init lines in the two logs show which.

### The whole-codebase report is unchanged

```gherkin
Given main checked out
When  the developer runs bun run report with no base
Then  every category but Coding Guidelines Compliance matches a run from before this change
And   Coding Guidelines Compliance and the judge show as off
```
