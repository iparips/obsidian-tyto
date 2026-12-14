---
created: 2026-12-14
updated: 2026-12-14
---

# Acceptance Criteria

## Setup

- A checkout with bun install run, and Java and ccsh as the developer page describes
- A finished bun run report

### The page opens from disk with no network

```gherkin
Given network access turned off
When  the user opens reports/index.html in a browser
Then  the tree, map and details panel all show
And   the browser's network panel lists no request leaving the machine
```

### A package's counts are the sum of its files

```gherkin
Given the tree
When  the user selects src/engine/turn
Then  each category's value equals the sum of that category across the files beneath it, or for Hotspots the highest
And   the ESLint counts match a jq count of reports/eslint/report.json for files under that path
```

### A file shows its findings and its coverage

```gherkin
Given src/session/views/obsidian/entry-markdown-render.ts, which has a CRAP finding at line 35
When  the user selects it
Then  the details panel lists the finding under Complexity and coverage, with its line and CRAP 30
And   shows the file's four coverage percentages
And   its coverage link opens the vitest page for that file, with uncovered lines marked
```

### Drilling down the tree updates the other panes

```gherkin
Given the page as it opens
When  the user expands src/engine, then selects src/engine/turn
Then  the map zooms into src/engine/turn
And   the details panel lists the findings for the files under src/engine/turn alone
```

### The panes resize

```gherkin
Given the three panes
When  the user drags the divider between the tree and the map
Then  the tree widens and the map narrows, and the map redraws to fit
```

### Sorting puts the worst first

```gherkin
Given the tree
When  the user sorts by ESLint
Then  the folder with the most ESLint warnings is first at each level
```

### The map shows changes in a chosen window

```gherkin
Given the map coloured by ESLint findings
When  the user lays Changes over it and picks the month window
Then  files with a moderate change count carry sparse stripes, those with a high count dense crosshatch, and the rest none
And   a file's change count matches git log --since for that file
```

### The test toggle adds and removes test files

```gherkin
Given the page as it opens, with test files excluded
When  the user turns the toggle off
Then  tests folders and src/testUtils appear in the tree and on the map
And   each folder's fallow and Changes counts grow by its test files' findings
And   a test file's details say its coverage and ESLint are not in scope, not 0
```

### A failed tool shows as not run

```gherkin
Given eslint.report.config.mjs with a syntax error typed into it by hand
When  the user runs bun run report and opens reports/index.html
Then  the ESLint category says it did not run, and shows no zero counts
And   the fallow categories and coverage show as normal
```

### Failed coverage shows as not run

```gherkin
Given a unit test changed by hand to fail
When  the user runs bun run report and opens reports/index.html
Then  the tree still lists every file in scope
And   the details panel and Complexity and coverage both say coverage did not run
And   the ESLint category shows as normal
```

If the page is missing altogether, the report-page step failed: its summary note and reports/logs/report-page.log carry the error.
