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

Line 11, the contents entry, and line 43, the heading it links to, become `5. [The ESLint Rules](#the-eslint-rules)` and `## The ESLint Rules`.

Line 29:

```markdown
report.config.mjs sets two things; every other setting takes the package's default, which is Tyto's layout: src, its .ts and .tsx files less declarations, and reports/. eslintConfig's default, ESLint's own lookup, finds eslint.config.mjs, so the report lints with the config bun run lint runs.
```

Line 31, from "vite.config.mts, both ESLint configs" to the end, becomes "vite.config.mts, eslint.config.mjs and report.config.mjs import it, and scripts/tests/test-files.test.mjs fails if one writes a test glob of its own." Line 32, the eslintConfig bullet, goes.

Line 45:

```markdown
eslint.config.mjs checks the code-generation skill's limits over src: 120 lines a file, 20 a function, 60 for a .tsx component, one level of branching, plus complexity 10 and 4 parameters. It also flags loops, more than one class a file, parameter reassignment, Result and Verdict type names, and function-valued parameters and properties without the Fn suffix, other than on-prefixed props and a ref's current. Every rule is an error, and a site kept after review carries an eslint-disable comment saying why.
```

Line 47, from "It lints test files too", stands.

## F1: The Coverage Gate's Docs

docs/developer/3-code-health-report.md line 37, from "The report names the folder":

```markdown
The report names the folder, reports/coverage. bun run test leaves coverage off. bun run test:coverage turns it on, writing vitest's default folder, coverage/, then fails on any coverage finding the report would list, through the package's CoverageGate.
```

scripts/code-health-report/README.md gains a section before Building It, and its contents list an entry for it, Building It becoming 10:

````markdown
## Gating On Coverage

```javascript
import { CoverageGate } from 'code-health-report/coverage-gate'

const gaps = CoverageGate.listGaps(coverageFinal, root)
```

The coverage findings the page would list, read from a parsed Vitest coverage-final.json, for a repo that fails its build on them. Each gap is { path, line, group, title, message }, its path relative to root and its title the function's name, or null. The rule is the page's: a function no test runs, and a file under 80 percent of lines.
````

## F2: docs/developer/3-code-health-report.md

Line 23:

```markdown
- verify and lint do not run it, but fail on every finding it would list: lint on the ESLint rules, verify on coverage and fallow too. The Build workflow runs it beside the build, never failing it.
```

Line 41, up to "Both read .fallowrc.jsonc", whose sentence and the rest stand:

```markdown
The package brings its own fallow. Tyto keeps its own too, at its own pin, for bun run lint:fallow, which verify and the Build workflow run: dead code and health with coverage, then dupes and security, each failing on any finding.
```

Reading It On GitHub, the third bullet, line 55:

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
