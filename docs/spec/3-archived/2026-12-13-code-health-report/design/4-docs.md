---
created: 2026-12-13
updated: 2026-12-13
---

# Docs

## Developer Page

docs/developer/3-code-health-report.md (new):

- Running it: bun run report, the roughly 45 seconds it takes, and its exit code.
- What each file under reports/ holds, from the Output tree in [2-report-script.md](2-report-script.md).
- The churn windows and how each is dated.
- What the report does not check: naming, blocks, state, folder purpose and comments, so a clean report is not full compliance with the skill.

CONTRIBUTING.md, after line 32, the Evals entry:

```markdown
- [Code health report](docs/developer/3-code-health-report.md) - running bun run report, what each output holds, and the health page
```

AGENTS.md, in the Build block after line 92:

```bash
bun run report    # coverage, fallow, the report lint and the health page, into reports/
```

## The Evaluation

research/14-tool-evaluation.md in docs/spec/3-archived/2026-12-10e-idea-code-health-report, per the requirements, with a line added to that folder's research/01-index.md. Its per-tool sections start from the counts in [5-tool-runs.md](5-tool-runs.md) and judge them against the full run.
