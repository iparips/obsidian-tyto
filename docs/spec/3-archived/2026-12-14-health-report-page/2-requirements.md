---
created: 2026-12-14
updated: 2026-12-14
---

# One Page For The Code Health Findings

## Motivation

bun run report writes each tool's findings to its own file. fallow's viz has the drill-down wanted, a package or file with its findings beside it, but it holds only fallow's findings. It does not link to coverage, and it cannot take in ESLint's.

Reading one file's health today means four files: fallow's health, dupes, dead-code and security JSON, the ESLint JSON, and the vitest coverage page. The evaluation in 2026-12-10e-code-health-report judged the unified tool premature because nobody had said which findings mattered. Ilya has now chosen them, listed under Categories below.

## In Scope

### The page

- bun run report also writes reports/index.html, one self-contained page that opens from disk. It needs no server and makes no network request.
- Three panes, per D1: a folder and file tree on the left, a map of the codebase in the middle, and a details panel on the right.
- The panes are resizable: dragging the divider between two panes widens one and narrows the other.
- The scope is src, less declaration files, per D3. The tree and map come from that file list, not from coverage-final.json, so both build when coverage failed.
- A toggle at the top of the page excludes test files: anything in a tests folder, and src/testUtils. It starts on, so the page opens on the coverage scope. Turning it off adds the test files to the tree, the map, every count and the details. ESLint and coverage exclude tests in their own config, so a test file's ESLint and coverage say not in scope rather than 0.
- A test file has no coverage of its own, and its details say so rather than showing 0%.

### The tree, left

- Every folder and file in scope, each showing its value in the chosen category. A folder's value sums the files beneath it, except Hotspots: a score does not add up, so a folder shows the highest beneath it.
- Folders expand and collapse, so the user drills down one level at a time. The tree opens with src's top-level folders showing.
- Sortable by that count, so the worst folder or file comes first at each level.
- Selecting a folder or file in the tree selects it on the map and updates the details panel, and selecting on the map does the same in the tree.

### The map, middle

- A treemap like fallow's viz: nested boxes for folders, a box per file sized by lines of code, so the layout stays put whichever category is shown.
- One category, chosen from the list below, colours the boxes in three bands: grey below moderate, ochre from moderate, red from high, with the levels in D5. A legend states them.
- A second category can be laid over the first as hatching, per D4, so two dimensions read at once: changes in a month with CRAP, or changes with ESLint findings. Sparse stripes mark a moderate value and dense crosshatch a high one, at the same levels the colour uses.
- Selecting a folder zooms the map into it, with a way back out to the whole codebase.

### The details, right

- For the selected folder or file, each finding in the chosen category, or both when a second is laid over: the file, the line, the function or export named, and the tool's message.
- For a file, also its coverage from coverage-final.json: statements, branches, functions and lines as percentages. It links to that file's page in the vitest HTML report, which marks the uncovered lines.

### Categories

From fallow:

- Complexity and coverage: every fallow health finding, each naming the limit it reached: cyclomatic 20, cognitive 15 or change risk (CRAP) 30, at or above. Also every function over fallow's 60-line size limit, which health.json lists under large_functions rather than findings. CRAP combines cyclomatic complexity with measured coverage.
- Each file also shows its highest CRAP score, from measured coverage, labelled by the viz's rule: high complexity, no test coverage at 30 or above, high complexity, low test coverage at 10 or above. The label is shown, not counted. fallow viz takes no coverage and estimates it, so its labels can differ from the page's, and the page's are the ones to believe.
- Duplication: each clone group a file takes part in, with the other files and lines in the group.
- Unused code: unused files, exports, types and class members, from dead-code.
- Security: the security command's findings.
- Hotspots: fallow's hotspot score per file, for a chosen churn window, combining churn with complexity.

From git, for a chosen churn window, week, month, quarter, year or all as the report already defines them:

- Changes: the number of commits that touched each file in the window. Every file with one commit or more counts, including those below fallow's three-commit floor for hotspots.

From ESLint, run with eslint.report.config.mjs, per D2:

- ESLint: one category counting every warning from all nine rules in the report config. On the map, the more warnings a file has, the stronger its colour, through the bands in D5.
- The details panel lists every warning, grouped by rule, with its line and message.
- Splitting ESLint into a category per rule is left for later.

### Running it

- A step in bun run report, run after the fallow, ESLint and coverage steps, reading their JSON files. It adds no tool and no dependency.
- When one of its inputs failed, it still writes the page. A category whose input is missing says it did not run, rather than showing zero.
- Change counts come from git log per window and do not depend on the code city, which is skipped when Java or ccsh is missing.
- When coverage failed, fallow health is skipped too, so the details panel says coverage did not run and Complexity and coverage says the same.
- The developer page, docs/developer/3-code-health-report.md, names reports/index.html as the place to start.

## Out of Scope

- Lines changed as a separate category: Changes counts commits, and fallow's hotspot score already weighs lines.
- fallow's architecture findings, and the dead-code kinds outside the four above: unused and unlisted dependencies, unlisted binaries and duplicate exports. They describe package.json and the repo, not a file in src.
- A 3D map: the code city already gives one.
- History between runs: the page shows one run, rewritten each time.
- Failing verify or CI on findings.

## References

### Task

- [scripts/report.mjs](../../../../scripts/report.mjs) - open first: the step list, the exit-code rule and the needs mechanism the new step joins
- [eslint.report.config.mjs](../../../../eslint.report.config.mjs) - the nine rules the ESLint category counts
- reports/fallow/health.json, dupes.json, dead-code.json, security.json and reports/eslint/report.json, after a bun run report - open when mapping a category to its JSON fields; fallow's carry a schema_version

### Project

- [design/2-report-script.md](../2026-12-13-code-health-report/design/2-report-script.md) - open when placing the step: the step table, output tree and skip rules the page step must follow
- [14-tool-evaluation.md](../../1-ideas/2026-12-10e-idea-code-health-report/research/14-tool-evaluation.md) - open when weighing noise: which fallow and lint findings proved false positives on Tyto
