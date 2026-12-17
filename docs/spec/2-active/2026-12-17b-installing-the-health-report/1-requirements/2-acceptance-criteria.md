---
created: 2026-12-17
updated: 2026-12-17
---

# Acceptance Criteria: Installing The Code Health Report

## Setup

- The copies of priorities.md and summary.txt kept before the change, from a run with the planted file in place
- The change made, and bun install run

The planted file is src/planted.ts. It earns coverage, ESLint and unused-code findings, and is never committed:

```typescript
export function planted(a: number, b: number): number {
  let total = 0
  for (let i = 0; i < a; i++) {
    if (i > b) {
      if (i % 2 === 0) total += i
    }
  }
  return total
}
```

### The report is unchanged

```gherkin
Given the kept copies, and src/planted.ts put back as it was for them
When  the user runs bun run report
Then  priorities.md differs only on its generated line, which names tyto-code-health
And   summary.txt differs only in dates and seconds
```

Both copies must list src/planted.ts with its findings: two empty reports match whatever the package does. Delete the file afterwards.

### The page still opens

```gherkin
Given a finished bun run report
When  the user opens reports/index.html from disk
Then  it shows the src tree, coloured by the chosen category
```

### The gate passes without the built-in copy

```gherkin
Given scripts/code-health-report is gone
When  the user runs bun run verify
Then  it passes, the coverage gate included
```

The test count falls by the package's own 281 tests, from 3,096 to 2,815 passing.

### CI installs the package and runs it

```gherkin
Given the change pushed to main
When  the Build workflow runs
Then  the build job passes
And   the report job's summary page shows priorities.md, naming tyto-code-health
```

A failure at Install dependencies most likely means bun.lock was not committed with package.json, since CI installs with a frozen lockfile.
