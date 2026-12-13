---
created: 2026-12-10
updated: 2026-12-10
---

# Research

Tools for a free, local code health report on Tyto, gathered on 2026-12-10.

- [02-dimensions.md](02-dimensions.md) - each dimension first asked for, the metric that measures it and the tool that produces it
- [03-coverage.md](03-coverage.md) - Vitest coverage: provider, include list, reporters and thresholds
- [04-complexity.md](04-complexity.md) - complexity tools compared, and the stale ones to skip
- [05-code-city.md](05-code-city.md) - CodeCharta: parsers, importers, churn windows and the quality gate
- [06-rule-flags.md](06-rule-flags.md) - which code-generation size rules a tool can flag, and how
- [07-ddd-checks.md](07-ddd-checks.md) - which building-block and naming rules a tool can flag, and which stay with review
- [08-other-dimensions.md](08-other-dimensions.md) - change risk, hotspots, duplication, dead code, structure, cohesion, test strength and type safety
- [09-recommendation.md](09-recommendation.md) - the proposed toolchain, the repo's starting point and the open questions
- [10-model-judge.md](10-model-judge.md) - a model judging the rules no deterministic check can, and who runs the model
- [11-unified-tool.md](11-unified-tool.md) - a tool of Tyto's own that merges every check into one model and one report
- [12-treemap-view.md](12-treemap-view.md) - the HTML view: a flat treemap of packages, sizing modes, file overlays and the drawing library
- [13-bugs-and-security.md](13-bugs-and-security.md) - where bugs and security issues come from, and how they show on the map
- [14-tool-evaluation.md](14-tool-evaluation.md) - each tool judged on one full run of bun run report, and the gaps a custom tool would fill
