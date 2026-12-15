---
created: 2026-12-15
updated: 2026-12-15
---

# Docs The Build Makes Stale

The replacement text for every doc passage the build changes, by the commit that changes it. Quoted text is the new passage whole; edit nothing around it.

## W2: docs/developer/architecture/4-the-turn.md

Line 10: TurnResult becomes TurnEnding. The rest of the sentence stands.

## W6: docs/developer/architecture/7-the-panel.md, What Builds A Panel

The table's Session and Panel rows:

```markdown
| Session | EngineFactory, HarnessToolsFactory | One bound note | The session repositories and the engine; the vault and command tools it is built over |
| Panel | SessionPanelPropsBuilder, SessionChannels, SessionStartingPoint | One visible panel | The listeners, askers, notices and panel props, and the entries and repositories it starts from |
```

The SessionController bullet:

```markdown
- SessionController drives one session's life once the leaf exists. It needs
  two registrations only the plugin can make, and takes them as one
  ObsidianEventRegistrations value rather than taking the plugin, which keeps
  Obsidian's lifecycle class out of wiring. It builds its SessionLeaf and
  SessionFileStore from the plugin scope and the manifest.
```

## G8: docs/developer/3-code-health-report.md

Line 3:

```markdown
bun run report runs coverage, fallow and the lint over the repo, builds a page from their results, and writes everything under reports/, which git ignores. verify, lint and the Build workflow gate on the same checks, so a finding fails them; the report ranks what there is.
```

Line 52's tree row:

```text
  eslint/                  every finding from eslint.config.mjs over src: report.json, and report.html to browse
```

Line 56:

```markdown
- test-files.mjs at the repo root is Tyto's one list of test code. vite.config.mts, eslint.config.mjs and report.config.mjs import it. scripts/tests/test-files.test.mjs fails if vite.config.mts, eslint.config.mjs's limit blocks or report.config.mjs writes a test glob of its own.
```

Line 59, from "eslint.report.config.mjs checks" to "Every rule is a warning.":

```markdown
- eslint.config.mjs checks the code-generation skill's limits over src: 120 lines a file, 20 a function, 60 for a .tsx component, one level of branching, plus complexity 10 and 4 parameters. It also flags loops, more than one class a file, parameter reassignment, Result and Verdict type names, and function-valued parameters and properties without the Fn suffix, other than on-prefixed props and a ref's current. Every rule is an error, and a site kept after review carries an eslint-disable comment saying why.
```

The rest of line 59, from "It lints test files too", stands.

Reading It On GitHub, the third bullet, line 71:

```markdown
- Findings never fail the report job: the build job beside it fails on them instead. A tool that fails does fail it, and the report and artefact are still written from the tools that ran.
```

## F1 And F2: The verify Line

At F2, AGENTS.md line 90, CONTRIBUTING.md line 21 and docs/developer/1-building-and-installing.md line 12, padded to each block's column:

```text
bun run verify    # typecheck, tests with the coverage gate, lint, fallow, format, then bundle for development
```

AGENTS.md line 93, at G8:

```text
bun run report    # coverage, fallow, the lint and the health page, into reports/
```

Under verify in AGENTS.md's and 1-building-and-installing.md's blocks, F1 adds the first of these lines and F2 the second:

```text
bun run test:coverage # the unit suite, failing on any coverage finding the report would list
bun run lint:fallow   # unused code, complexity, duplication and security, after test:coverage
```
