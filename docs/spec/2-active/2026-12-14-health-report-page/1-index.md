---
created: 2026-12-14
updated: 2026-12-14
---

# Health Report Page

| Stage        | Reviewed   | Findings               |
| ------------ | ---------- | ---------------------- |
| Requirements | 2026-12-14 | 7: 7 fixed             |
| Design       | 2026-12-14 | 7: 7 fixed             |
| Build        | 2026-12-14 | 6: 4 fixed, 2 rejected |

One self-contained page, reports/index.html, joining fallow's findings, every ESLint warning and per-file coverage, drilled down by folder and file on a tree and a treemap, with a second category, such as changes in a churn window, hatched over the first. It builds on 2026-12-13-code-health-report.

- [0-prompt-build.md](0-prompt-build.md) - the prompt handing the build to a fresh session
- [0-prompt-design.md](0-prompt-design.md) - the prompt that handed the design to a fresh session; spent
- [2-requirements.md](2-requirements.md) - what the page shows, which categories, and how the report writes it
- [3-decisions.md](3-decisions.md) - the resolved requirements decisions, D1 to D5, and the design's assumptions: where the moderate and high levels start for colour and hatching, ESLint as one category, which files and the test toggle, and the three-pane layout
- [4-acceptance-criteria.md](4-acceptance-criteria.md) - the checks a person runs: offline, sums, a file's coverage, drilling down, resizing, sorting, changes in a window, the test toggle, a failed tool, failed coverage
- [design/1-index.md](design/1-index.md) - the design: the report-page step, how it joins the inputs, the levels, and how the page is built and drawn
- [unit-tests/1-index.md](unit-tests/1-index.md) - the unit-test plan for the joining and the page's pure modules, and how vitest finds tests under scripts
- [7-tasks.md](7-tasks.md) - build order, the developer page's new text, out of scope and references
- [test-coverage/1-index.md](test-coverage/1-index.md) - which branches the unit tests reach, and the gaps left to the acceptance checks
- [9-reviews-requirements.md](9-reviews-requirements.md) - what the requirements review found and what became of each
- [9-reviews-design.md](9-reviews-design.md) - what the design review found and what became of each
- [9-reviews-build.md](9-reviews-build.md) - the build's self-review: findings, checks and open questions
