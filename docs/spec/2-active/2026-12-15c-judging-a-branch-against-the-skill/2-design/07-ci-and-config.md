---
created: 2026-12-15
updated: 2026-12-15
---

# CI And Tyto's Config

## The Build Workflow's Report Job

Checked in .github/workflows/build.yml on 2026-12-15: the workflow runs on pull_request to main (build.yml:9-10), and the report job, build.yml:101-142, checks out with fetch-depth 0 (build.yml:110-113). Full history brings refs/remotes/origin/main, so the merge base is there. The job changes as follows; the build job does not.

```yaml
  report:
    if: github.event_name != 'release'
    runs-on: ubuntu-latest
    # Up from 15: a branch run makes up to 30 model calls, four at a time.
    timeout-minutes: 30
    permissions:
      contents: read

    steps:
      # Checkout, Install Bun and Install dependencies unchanged.

      # Pinned to the version whose flags the judge was checked against.
      - name: Install Claude Code
        if: github.event_name == 'pull_request'
        run: npm install -g @anthropic-ai/claude-code@2.1.347

      # Outside the workspace, so the repo's untracked files stay the branch's own.
      - name: Fetch the code-generation skill
        if: github.event_name == 'pull_request'
        run: git clone --depth 1 https://github.com/iparips/agent-config "$RUNNER_TEMP/agent-config"

      - name: Code health report
        env:
          CLAUDE_CODE_OAUTH_TOKEN: ${{ secrets.CLAUDE_CODE_OAUTH_TOKEN }}
          CODE_HEALTH_RUBRIC_DIR: ${{ runner.temp }}/agent-config/skills/code-generation
        run: |
          if [[ "$GITHUB_EVENT_NAME" == pull_request ]]; then
            bun run report --base origin/main
          else
            bun run report
          fi

      # Show the priorities and Upload the report unchanged.
```

- agent-config is public, checked with gh on 2026-12-15, so the clone needs no token. Its main at the time of the run is the rubric; the rubric hash shows when it moves.
- Node is on ubuntu-latest, and @anthropic-ai/claude-code 2.1.347 was npm's latest on 2026-12-15.
- A push to main runs the whole-repo report as today. The judge shows as off; the token is in the environment but nothing reads it.
- The API-key fallback (D1) replaces the CLAUDE_CODE_OAUTH_TOKEN line with `ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}`. Never both: the key outranks the token.

## Tyto's report.config.mjs

One setting joins the library's three. The list names, in the skill's words, the rules eslint.report.config.mjs checks.

```javascript
  // eslint.report.config.mjs checks these, so the judge leaves them out.
  judgeSkippedRules: [
    'File length: 120 lines a file, 240 a test file',
    'Function length: 20 lines',
    'Branching: one level per function',
    'Loops: map or forEach over for and while',
    'One class per file',
    'No reassigning or mutating a parameter',
    'Type names ending in Result or Verdict',
    'The Fn suffix on function-valued parameters and properties',
  ],
```

judgeModel and judgeMaxFiles take their defaults.

The README and Tyto's doc change as [08-docs.md](08-docs.md) gives them.
