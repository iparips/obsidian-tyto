---
created: 2026-12-14
updated: 2026-12-14
---

# Acceptance Criteria: Fixing The Report Findings

The unit suite proves each class still does what it did. These checks cover what it cannot: the plugin as Obsidian loads it, which src/main.ts assembles with no unit coverage and wiring with partial, the evals, which run only in CI, and the gates.

## Setup

- A development build installed with ./install into a test vault holding a few notes and one daily note
- A configured Mistral API key
- A checkout with this work's commits, and bun run report run on it

### A spoken edit lands as before

```gherkin
Given a note open in the editor
When  the user records "add buy milk to the list" and stops
Then  the panel shows the turn's progress lines, then the finished turn
And   the note gains the item, as it did before this work
```

If the panel never leaves the recording state, suspect wiring: a builder split that dropped a listener.

### A question the model asks still parks and resumes

```gherkin
Given a session bound to no note
When  the user asks to edit "the shopping note" and two notes match
Then  the panel offers both notes as choices
And   picking one finishes the turn against that note
```

### The panel's history and icon render unchanged

```gherkin
Given a session with three finished turns
When  the user scrolls the panel's history and expands an earlier turn
Then  each turn shows its instruction, progress lines and markdown result as before
And   the owl shows in the panel header and as the ribbon icon
```

### The report shows the in-scope files clean

```gherkin
Given the finished build
When  the user runs bun run report and opens reports/priorities.md
Then  no source or test file is listed
And   the two security findings are gone, each suppressed with its reason
```

### The evals still run

```gherkin
Given this work pushed to a branch
When  the user runs the Evals workflow in GitHub Actions on that branch
Then  the run loads its cases and reports a verdict for each
And   the pass rate is within the usual spread of the last runs on main
```

Never run the evals locally. If the run reports no cases, suspect the eval entry or setup files, which D15 declares to fallow.

### A dead helper member is still caught

```gherkin
Given the per-file suppressions D14 adds to the fakes
When  the user adds a public method nothing calls to a class in src/testUtils/evals
And   runs bun run report
Then  the Test Code sections list that method as unused
```

Use a public method: fallow does not report unused private members. Run it on a scratch change and discard it. If nothing is listed, a suppression reaches further than the fakes it was written for.

### A regression fails the gate

```gherkin
Given the gate this work added
When  the user adds a for loop to src/search/note-grep.ts and runs bun run lint
Then  lint fails, naming no-restricted-syntax on that line
```

```gherkin
Given the gate this work added
When  the user exports an unused function from src/search/note-grep.ts and runs bun run verify
Then  verify fails, with fallow naming the unused export
```

Run each on a scratch change and discard it. If lint passes, the rule was promoted in eslint.report.config.mjs only, not in eslint.config.mjs.
