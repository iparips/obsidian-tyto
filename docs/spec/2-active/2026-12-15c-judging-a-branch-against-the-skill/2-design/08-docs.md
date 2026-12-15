---
created: 2026-12-15
updated: 2026-12-15
---

# The Docs

Text for the package README, as the library's 07-readme.md gives it, and Tyto's doc, as its 08-tyto-doc.md gives it. Each item names the section and says whether the text is added or replaces a line.

## The Package README

What A Repo Supplies, a bullet added after the Node bullet:

```markdown
- For a branch run, Claude Code installed and signed in, and CODE_HEALTH_RUBRIC_DIR naming the folder of the code-generation skill the judge reads: its SKILL.md and references/.
```

Running It, bullets added at the end:

```markdown
- `code-health-report --base <revision>` reports on a branch: the files changed since the merge base of HEAD and the revision, uncommitted and untracked files included. The tools still run over the whole repo; the page and priorities.md show only those files. It also runs the judge, below.
- A revision git finds no merge base for stops the run before anything is touched.
```

Checking The Setup, sentence added after "Anything wrong carries its fix.":

```markdown
With --base, it also checks that claude runs and that CODE_HEALTH_RUBRIC_DIR holds a SKILL.md.
```

report.config.mjs: three table rows, and the switches line gains judge.

```markdown
| judgeModel        | 'claude-opus-5-5'             | the model each judge call asks for                                  |
| judgeMaxFiles     | 30                            | the most files one branch run judges                                |
| judgeSkippedRules | []                            | rules the judge leaves out, since a linter checks them              |
```

What It Writes, two lines added to the tree:

```text
  judge/              findings.json, every finding the judge kept; system-prompt.md, the rubric as sent
  logs/judge.log      the judge's run, each call's tokens and result, and each file's prompt
```

A section added after Working From priorities.md:

```markdown
## Judging A Branch

With --base, the judge step sends each changed file whole, with its diff, to claude -p, against the code-generation skill. Its findings show as the Conformance category and as an unscored list at the end of priorities.md. They never move the ranking or fail the run; a judge that cannot run does fail its step.

- It runs claude -p from an empty temporary folder with --safe-mode, --setting-sources '', --strict-mcp-config and --tools '', so it reads none of your CLAUDE.md, settings, skills or hooks. A run on your machine and one in CI judge from the same context.
- It reports a finding only on a line the branch changed, or in a file it added.
- It judges at most judgeMaxFiles files, source before tests and most-changed first, and names the rest as not judged.
- The page and priorities.md name the model that answered and a hash of the rubric. Compare two runs only when both match.
- If two runs on the same commit disagree, compare each file's context tokens in their logs/judge.log. Beyond about 150 apart, one run loaded context the other did not.
- In CI, set CLAUDE_CODE_OAUTH_TOKEN from claude setup-token, or ANTHROPIC_API_KEY, never both.
```

Reading The Page, a bullet added at the end:

```markdown
- Conformance counts the judge's findings on a branch run. A file the judge did not reach shows a dash, and its panel says why.
```

## Tyto's Doc

Running It, a bullet added after the first:

```markdown
- Before pushing a branch, run `bun run report --base origin/main`. It needs CODE_HEALTH_RUBRIC_DIR exported once in your shell profile, naming agent-config's skills/code-generation.
```

Tyto's Settings, a bullet added at the end:

```markdown
- judgeSkippedRules names, in the skill's words, the rules eslint.report.config.mjs checks, so the judge leaves them out. Add a line here when a rule is added there.
```

Reading It On GitHub: "Every push to main and every pull request runs the report in the Build workflow's report job." is replaced by:

```markdown
Every push to main runs the whole-repo report in the Build workflow's report job. A pull request runs it against origin/main, judge included, signed in from the CLAUDE_CODE_OAUTH_TOKEN secret. That token comes from claude setup-token and lasts about a year: a 401 in logs/judge.log means it is time to make a new one.
```

What It Does Not Check: the paragraph gains a last sentence.

```markdown
A branch run's judge reads changed lines against the skill's naming, block, state, comment and existing-file rules, and its findings are a model's: read each against the code.
```

CONTRIBUTING.md's description of the doc gains `, and judging a branch` at its end.
