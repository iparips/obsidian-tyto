---
created: 2026-12-14
updated: 2026-12-14
---

# Design: The Health Report Page

How bun run report gains a step writing reports/index.html, and how that page joins the tools' JSON and draws its three panes.

- [2-overview.md](2-overview.md) - goal, what changes in the report, the step's sequence, and the change to scripts/report.mjs
- [3-data.md](3-data.md) - the inputs, how they join per file, and every category's moderate and high levels with the spread behind them
- [4-page.md](4-page.md) - how the page is built with no new dependency: bundling, embedded data, the treemap, hatching, panes and interactions
- [5-data-shape.md](5-data-shape.md) - the data shape the page reads, the categories list and Band
- [6-modules.md](6-modules.md) - the report's other new modules: their signatures, and the root each takes
- [7-page-modules.md](7-page-modules.md) - the page's modules: FolderTree, TreemapLayout, PageStateRepository and the panes
- [8-priorities.md](8-priorities.md) - reports/priorities.md: what it holds and how a file is scored
- [../unit-tests/1-index.md](../unit-tests/1-index.md) - the unit-test plan, and how vitest picks up tests under scripts
- [../7-tasks.md](../7-tasks.md) - build order, the developer page's new text, and out of scope
