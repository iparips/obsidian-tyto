---
created: 2026-12-15
updated: 2026-12-15
---

# Acceptance Criteria

## Setup

- A checkout with this spec built
- bun run report run, and reports/index.html open in a browser

### Every coloured cell has a panel entry

```gherkin
Given the page coloured by Complexity and coverage
When  the user selects src/session
Then  each ochre or red file in the map is listed in the panel
And   each entry shows the finding count and highest CRAP that set its colour
```

### Headings take the colour they explain

```gherkin
Given the page coloured by Complexity and coverage
When  the user selects src/session/transcript/document/transcript-entry-lines.ts, ochre in the map with no findings
Then  the Complexity and coverage heading is ochre
And   the highest CRAP figure is ochre, since it set the band
But   the Coverage and Size headings stay plain
```

If a sibling build has brought transcript-entry-lines.ts below CRAP 10, use any ochre file with no findings.

### The panel lists the worst files first

```gherkin
Given the page coloured by ESLint
When  the user selects src
Then  red files are listed before ochre ones
And   within a band, files run from highest figure to lowest
```

### A file lists its worst violations first

```gherkin
Given the page coloured by ESLint
When  the user selects a red file with findings from several rules
Then  its most severe violations are listed first
And   each violation's heading is in the colour that violation sets
```

### The eval harness is measured as source

```gherkin
Given the report scope set to Source files
When  the user selects src/testUtils/evals/run/turn-driver.ts
Then  the panel shows its coverage figures and a link to its vitest page
And   its tests folder and suite.eval.ts appear only under Test files
```

If turn-driver.ts reads "not in scope", vitest did not list it in coverage-final.json: check the assumption in 3-decisions.md about untested files.

### A test file is not coloured by CRAP alone

```gherkin
Given the report scope set to Test files, coloured by Complexity and coverage
When  the user looks at a tests folder with no complexity findings
Then  its files are grey
```
