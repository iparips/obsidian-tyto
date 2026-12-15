---
created: 2026-12-15
updated: 2026-12-15
---

# Acceptance Criteria: Code Health Report Library

## Setup

- Tyto at the commit before the move, with reports/ from a bun run report kept aside for comparison
- Tyto after the move, with dependencies installed
- A scratch TypeScript repo outside Tyto, with git history, source under a folder not named src, tests in spec folders, ESLint and Vitest installed with json and html among Vitest's coverage reporters, and no fallow of its own. It installs a packed copy of the package, built first and made with npm pack, so nothing it imports can resolve from Tyto's node_modules through a symlink

### Tyto's page is unchanged by the move

```gherkin
Given Tyto after the move
When  the user runs bun run report and opens reports/index.html
Then  every category, folder figure and file's findings match the page kept aside
And   priorities.md ranks the same files in the same order
```

If figures differ only in hotspots or changes, check the run dates first: a window starts from today, so two runs on different days count different commits.

### The report runs under Node with no Bun installed

```gherkin
Given the scratch repo, on a machine or shell with no bun on the PATH
When  the user runs the package's command with node
Then  the run ends with exit 0 and writes index.html, which opens from disk
```

### Another repo's layout comes from its config

```gherkin
Given the scratch repo's report.config.mjs names its source root and its spec test globs
When  the user runs the command and opens index.html
Then  the tree starts at that source root
And   Report scope's Test files lists only files under its spec folders
```

### The repo's own ESLint rules are what the page shows

```gherkin
Given the scratch repo's ESLint config warns on one rule Tyto does not use
When  the user runs the command
Then  that rule's warnings appear in the ESLint category and in priorities.md
```

If ESLint fails to start instead, it is resolving the plugins from the package rather than the repo.

### A step switched off is off, not failed

```gherkin
Given the scratch repo switches coverage off in report.config.mjs
When  the user runs the command
Then  the summary shows coverage as off, fallow health as ran, and the run exits 0
And   the page and priorities.md say coverage did not run, rather than showing it as zero
And   the Complexity category still shows fallow's findings
```

### A wrong config deletes nothing

```gherkin
Given the scratch repo after a run, with its output folder in place
And   report.config.mjs gains an unknown setting and an outDir of its source root
When  the user runs the command
Then  both problems are printed and the run exits 1
And   the output folder and the source root are as they were
```

### A missing tool is named, and the rest still runs

```gherkin
Given the scratch repo with ESLint uninstalled
When  the user runs the command
Then  Setup: names eslint as missing, with its fix, before any step runs
And   coverage and every fallow step run, the page shows ESLint as not run, and the run exits 1
When  the user runs the command with --doctor
Then  it lists the config, each tool's version and path, every step and the environment, eslint marked missing
And   it exits 1 and leaves the output folder as it was
```
