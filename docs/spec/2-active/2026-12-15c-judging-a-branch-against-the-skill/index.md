---
created: 2026-12-15
updated: 2026-12-15
---

# Judging A Branch Against The Skill

| Stage        | Reviewed   | Findings           |
| ------------ | ---------- | ------------------ |
| Requirements | 2026-12-15 | 9: 9 fixed         |
| Design       | 2026-12-15 | 10: 10 fixed       |
| Build        | 2026-12-15 | 6: 1 fixed, 5 open |

Adds a diff option to bun run report, naming a base revision, and a model judge that reads each changed file against the code-generation skill's rules no lint rule checks.

## Requirements

- [1-requirements/1-requirements.md](1-requirements/1-requirements.md) - the diff option, the judge, how its findings show and fail
- [1-requirements/2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks a person runs: the setup token, narrowing, a planted breach, hand-labelled accuracy, CI agreement, the unchanged full report
- [1-requirements/decisions/1-index.md](1-requirements/decisions/1-index.md) - D1 to D7, all resolved, and the assumptions
- [1-requirements/4-review.md](1-requirements/4-review.md) - what the requirements review found and how each finding was fixed

## Design

- [2-design/01-prompt.md](2-design/01-prompt.md) - the prompt that handed the design to a fresh session; spent
- [2-design/02-design.md](2-design/02-design.md) - goal, behaviour change, sequence, the library's missing seams, out of scope; links the topic files
- [2-design/03-change-set.md](2-design/03-change-set.md) - --base, the merge base, the git commands, what narrows
- [2-design/04-judge.md](2-design/04-judge.md) - the exact claude -p invocation, its isolation measured, signing in, the schema, the cap
- [2-design/05-judge-prompt-and-log.md](2-design/05-judge-prompt-and-log.md) - the prompts, the rubric hash, findings.json, logs/judge.log
- [2-design/06-compliance.md](2-design/06-compliance.md) - the settings, setup rows, the category, the page and priorities.md
- [2-design/07-ci-and-config.md](2-design/07-ci-and-config.md) - the report job and Tyto's config
- [2-design/08-docs.md](2-design/08-docs.md) - the text the package README and Tyto's doc gain
- [2-design/09-interfaces.md](2-design/09-interfaces.md) - every new class
- [2-design/10-changed-signatures.md](2-design/10-changed-signatures.md) - signatures that change on the library's classes
- [2-design/11-tasks.md](2-design/11-tasks.md) - the build order, four commits
- [2-design/unit-tests/1-index.md](2-design/unit-tests/1-index.md) - the unit-test plan, per class
- [2-design/decisions/1-index.md](2-design/decisions/1-index.md) - D8 to D13, all settled by the design, and the assumptions
- [2-design/12-review.md](2-design/12-review.md) - what the design review found and how each finding was fixed

## Build

- [3-build/prompt.md](3-build/prompt.md) - the prompt that hands the build to a fresh session, once the library is built
- [3-build/review.md](3-build/review.md) - the build's self-review: findings, checks and open questions
- [3-build/test-coverage/1-index.md](3-build/test-coverage/1-index.md) - what the tests reach, per class and method, and the gaps
