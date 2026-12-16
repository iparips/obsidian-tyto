---
created: 2026-12-15
updated: 2026-12-15
---

# Judging A Branch Against The Code-Generation Skill

## Motivation

The health report measures size, shape, duplication, dead code, coverage and churn. Its own doc says what it does not check: naming, building blocks, where state changes, a folder's purpose, comments. Those are most of the code-generation skill, and today only a person reading the diff catches a breach.

A model can read code against the skill's text and say where it falls short. Judging all of src is about a million input tokens a run, so the judge reads a change set instead: the files a branch changed against origin/main. That is also the moment a finding is cheapest to act on, before the branch merges.

Decisions are in [decisions/1-index.md](decisions/1-index.md), and the checks a person runs in [2-acceptance-criteria.md](2-acceptance-criteria.md).

## In Scope

### Running against a diff

- An option on bun run report naming a base revision, such as origin/main. The change set is every file in scope that differs between the merge base of HEAD and that revision and the working tree, so uncommitted work counts when run locally (D5). Untracked files that git does not ignore count too, as new files.
- With the option, the page and priorities.md show only the change set's files, in every category (D2). Without it, every check runs over the whole codebase as today, and the judge is left out.
- Deleted files leave the change set. Renamed files count under their new path.
- summary.txt and the page name the base revision, the merge-base commit and how many files the change set holds.

### The judge

- A new report step, the judge, that sends the skill's rules and each changed file to a model, and records what it finds. It runs only with the diff option.
- The rubric is the code-generation skill's SKILL.md and its references, read from the folder an environment variable names (D4).
- The judge sees the rubric, the file and its diff, and nothing from the repo or the developer's setup. Locally, claude -p would otherwise load the repo's and the developer's CLAUDE.md, settings, hooks and skills, which CI does not have. The run shuts them out, so a local run and a CI run judge from the same context. Claude Code's own fixed context, the same in both places but for the platform, still reaches it (D9).
- The judge leaves out the rules eslint.config.mjs already checks: file and function size, branching depth, loops, one class per file, parameter reassignment, the Result and Verdict names and the Fn suffix. The rest of the skill is its rubric.
- It sees each changed file whole, with that file's diff, so it can judge the existing-files rule: the unchanged path stays unchanged (D3).
- It reports a finding only on a changed line, or on a file the branch added. A breach in untouched lines of a changed file is not the branch's.
- Each finding carries the file, the line, the rule's heading in the skill, a one-sentence reason and the model's confidence.

### Locally and in CI

- One command runs a branch report in both places: bun run report with origin/main as the base. Nothing in the report knows which it is in, beyond the credentials and the skill path the environment supplies (D1, D4).
- The Build workflow's report job, on a pull request, runs the report against origin/main instead of the whole codebase. It already checks out full history, so origin/main and the merge base are there. On a push to main it keeps running the whole-codebase report, without the judge.
- On a pull request the checkout is GitHub's merge of the branch into main, so the change set is exactly the pull request's files.
- The job checks out agent-config, which is public, and points the run at its code-generation skill.
- The judge runs through claude -p in both places. CI installs Claude Code and signs it in from a repo secret (D1).

### On the page and in priorities.md

- A Coding Guidelines Compliance category: a file's count of judged findings, banded like the other counting categories (D6).
- The details panel lists each finding with its rule and reason, marked as judged by a model.
- priorities.md lists judged findings in a Coding Guidelines Compliance list under the ranking, unscored, so they do not move it (D6).
- The report names the model and a hash of the rubric, so two runs compare only when both match.

### Failure

- The judge's findings never fail the run, like every other tool's.
- With the diff option given, a judge that cannot run fails its step and the run exits 1, as any other tool does. A run without the option reports the judge as off, not failed.

## Out of Scope

- Judging the whole codebase. The research in 2026-12-10e-code-health-report costs it at a million tokens a run; a full run comes later, if ever, with a cache by file hash.
- The skill's 10-files-a-folder limit. No tool checks it today, and the judge sees one file at a time; it suits a countable check of its own.
- Posting judged findings to the pull request as comments or annotations. A GitHub agent may read the report and post them later, as its own change.
- Repo-specific guidance in the rubric, such as the conventions in Tyto's CLAUDE.md. The rubric is the skill alone for now (D4).
- Rewriting the code to fix a finding. The judge reports; a person or a coding session acts.

## Prerequisites And Blockers

- 2026-12-15b-code-health-report-library: the report moved into a library inside Tyto, which this change extends (D7). Owner: this repo. State on 2026-12-15: requirements and design committed on main (6390446, 4e012b5), every decision resolved, nothing built.

## References

### Task

- [The library's package layout](../../../3-archived/2026-12-15b-code-health-report-library/2-design/03-package.md) - open first: where today's paths move. scripts/report.mjs becomes bin/code-health-report.mjs, which parses only --doctor, and the step list moves to runner/report-steps.mjs
- [The library's config](../../../3-archived/2026-12-15b-code-health-report-library/2-design/04-config.md) - where the base revision and the skill path's variable join report.config.mjs
- scripts/report-page/scope-files.mjs - the file scope every category reads; the change set narrows it. Moves under the package's report-page/
- scripts/report-page/categories.mjs - where Coding Guidelines Compliance joins as a category with its levels and legend
- scripts/report-page/priorities-markdown.mjs - where the unscored Coding Guidelines Compliance list joins priorities.md
- eslint.config.mjs - the rules the judge leaves out, since ESLint already checks them

### Project

- [2026-12-10e-code-health-report research: the model judge](../../../1-ideas/2026-12-10e-idea-code-health-report/research/10-model-judge.md) - open when shaping the judge's prompt and output: the rules it covers, strict JSON, keeping it honest, who runs the model
- [2026-12-15b-code-health-report-library](../../../3-archived/2026-12-15b-code-health-report-library/index.md) - open when designing: the library's config and step list are what the diff option, the judge and the category extend (D7)

### Architecture

- [docs/developer/3-code-health-report.md](../../../../developer/3-code-health-report.md) - open when adding the option and the category: what each output holds, and the doc this change extends
