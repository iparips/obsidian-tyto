---
created: 2026-12-14
updated: 2026-12-14
---

# Reviews: Build

## Build Review

2026-12-14: self-review, not ready with six findings. Four fixed and two rejected; the build is now ready. Test coverage is in [test-coverage/1-index.md](test-coverage/1-index.md).

### Build-1: Seven functions ran over 20 lines [fixed]

The report config's limits, run over scripts/report-page, flagged Toolbar.mount at 32 lines, PageHtml.build 29, TreePane.createRow 27, DetailsPane.createCoverage 26, MapPane.createBox 22, PageData.collectSources 21 and Toolbar.createLegend 21.

Fixed: each split along its seams. Expanding a folder moved into PageStateRepository.toggleExpanded, with two tests, and the page markup into PageHtml.render.

### Build-2: file-findings.mjs ran to 130 lines [fixed]

max-lines counted 130 against 120. The locate helper's spread wrapped each finding over five lines.

Fixed: fromEslint and describeCloneGroup build their findings in place, and the file passes the limit.

### Build-3: PaneDividers.resize mutated its widths parameter [fixed]

pane-dividers.mjs wrote widths.tree and widths.details through the parameter, which no-param-reassign flags.

Fixed: resize returns new widths and mount keeps them in its closure.

### Build-4: ESLint findings named their rule twice [fixed]

In the browser each ESLint line read line 18 · max-lines-per-function · max-lines-per-function, since a finding's title and group are both its rule.

Fixed: DetailsPane.describeFinding drops a title equal to its group.

### Build-5: page/ holds eleven files against a limit of ten [rejected]

scripts/report-page/page/ holds nine modules, dom.mjs among them, plus page.css and tests/.

Rejected: page.css is a stylesheet the bundle inlines, not a module, so the package holds ten code files. Folding dom.mjs into the panes would copy its helpers four times.

### Build-6: Dom and PaneDividers write to an element they were passed [rejected]

no-param-reassign flags Dom.setProp setting textContent and PaneDividers.mount setting style.gridTemplateColumns.

Rejected: writing to that element is each method's purpose. A DOM node cannot be returned new as a value can.

### Checks

| Check             | Result                                                                                                                                                                               |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Design delta      | Five deltas, each written back into the design: windowed findings, select and toggleExpanded, dom.mjs and FolderTree's helpers, omitted fallow arrays, the security finding's fields |
| Unrequested edits | Pass: report.mjs carries the three designed edits and one comment; vite.config.mts one include                                                                                       |
| New branch tests  | Pass with gaps by design: the I/O wrappers and panes, listed in test-coverage/1-index.md                                                                                             |
| Leftovers         | Pass: no TODO, console call, debugger or home-directory path under scripts/report-page                                                                                               |

### Open questions

- At the whole-codebase zoom, nine one-to-three-line index.ts files draw under 4px thick and are hard to click; they are selectable a zoom level down or from the tree. A minimum box size would trade layout fidelity for it.
- The dividers are 6px wide, a narrow target for a drag; a wider invisible hit area would help.

### Pre-existing

- None found on the lines the build touched.
