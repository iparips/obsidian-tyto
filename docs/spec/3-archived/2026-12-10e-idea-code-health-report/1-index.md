---
created: 2026-12-10
updated: 2026-12-16
---

# Code Health Report

Classification - Done

## Status

Archived 2026-12-16: built in 2026-12-13-code-health-report.

| Stage        | Status      |
| ------------ | ----------- |
| Discovery    | Done        |
| Requirements | Done        |
| Design       | Done        |
| Build        | Done        |

A free, local report on Tyto's code, run as part of the build and written to files: coverage, complexity, churn and size drawn as a code city, plus flags where code breaks the code-generation skill's size, block and naming rules. The report page, the library and the branch judge followed in 2026-12-14-health-report-page, 2026-12-15b-code-health-report-library and 2026-12-15c-judging-a-branch-against-the-skill.

Four tools cover it, none needing an account. Vitest measures coverage. fallow, an MIT Rust analyser, reports complexity, change risk, churn hotspots, duplication, dead code and cycles. ESLint flags the skill's rules, with custom rules for the block checks. CodeCharta merges coverage, complexity, churn and the flags into one map drawn as a 3D city.

Rules that need judgement go to a model judge, run by hand under the existing Claude Code subscription. A small tool of Tyto's own can merge every check, judged or not, into one data model with Markdown, HTML and CodeCharta views.

The view is a flat treemap of packages, sized by file count, lines or churn, with overlays on each file for size, complexity, guideline compliance, bugs and security.

- [research/01-index.md](research/01-index.md) - the research, one file per topic, ending in the recommendation and its open questions

## Sources

A multi-agent web search with three-vote verification of each claim, then checked by hand against shallow clones of MaibornWolff/codecharta and fallow-rs/fallow and the npm registry, all on 2026-12-10. No tool has been run on Tyto. Versions and dates will drift.
