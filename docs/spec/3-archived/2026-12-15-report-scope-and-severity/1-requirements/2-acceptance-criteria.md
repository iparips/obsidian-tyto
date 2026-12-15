---
created: 2026-12-15
updated: 2026-12-15
---

# Acceptance Criteria

The unit suite covers both orders, the figures and their tints, coverage scope, and CRAP leaving a test file grey. These checks need the real tools' output, or a judgement of how the page reads.

## Setup

- A checkout with this spec built
- bun run report run, and reports/index.html open in a browser

### Every coloured cell has a panel entry

```gherkin
Given the page coloured by Complexity and coverage
When  the user selects src/session
Then  each ochre or red file in the map is listed in the panel, red ones first
And   each entry shows the finding count and highest CRAP that set its colour
```

### Headings take the colour they explain, and stay legible

```gherkin
Given the page coloured by Complexity and coverage
When  the user selects src/session/transcript/document/transcript-entry-lines.ts, ochre in the map with no findings
Then  the Complexity and coverage heading is ochre
And   the highest CRAP figure in its entry is ochre, since it set the band
And   both read clearly in light and dark mode
But   the Coverage and Size headings stay plain
```

If a sibling build has brought transcript-entry-lines.ts below CRAP 10, use any ochre file with no findings.

If ochre text reads poorly on white, the tint rules in page.css are the place to change it, not the classes.

### A red ESLint file explains itself

```gherkin
Given the page coloured by ESLint
When  the user selects a red file with warnings from several rules
Then  the rule groups run from red or ochre to grey down the list
And   a reader can tell from the group colours which rules made the file red
```

### The eval harness is measured as source

```gherkin
Given the report scope set to Source files
When  the user selects src/testUtils/evals/run/turn-driver.ts
Then  the panel shows its coverage figures and a link to its vitest page
And   its tests folder and suite.eval.ts appear only under Test files
And   priorities.md ranks harness files among the source files
```

If turn-driver.ts reads "not in scope", vitest did not list it in coverage-final.json: check vite.config.mts's exclude against test-files.mjs.
