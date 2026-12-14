---
created: 2026-12-15
updated: 2026-12-15
---

# Docs Made Stale

Replacement text, each line replacing the whole of the line cited.

## docs/developer/3-code-health-report.md

Line 23, the panel bullet:

```markdown
- The panel on the right explains the selected folder or file's colour in each chosen category. A folder lists its files worst first: by band, then by the figure that set it. Each file shows those figures and its findings, worst group first. Every heading and figure that sets a colour is drawn in it. Coverage, with a link to the vitest page, and size follow.
```

Line 24, the report scope bullet:

```markdown
- Report scope picks Source files, Test files or All files, and opens on Source files. report.config.mjs names the test files, from the globs in test-files.mjs: tests folders, src/testUtils less the eval harness, and *.eval.ts entry files. A file vitest leaves out of coverage-final.json says its coverage is not in scope. Highest CRAP colours a file only where coverage measured it, since fallow scores an unmeasured file as if no test ran it.
```

Line 55, the coverage bullet:

```markdown
- Coverage covers src less the globs in test-files.mjs and declaration files, so the eval harness is measured as source. bun run test leaves coverage off.
```

Line 58, the ESLint bullet, changes one sentence: "It lints test files too, at 240 lines a file, twice the source limit." becomes "It lints test files too, the globs in test-files.mjs, at 240 lines a file, twice the source limit."

A new bullet after line 55:

```markdown
- test-files.mjs at the repo root is Tyto's one list of test code. vite.config.mts, both ESLint configs and report.config.mjs import it. scripts/tests/test-files.test.mjs fails if vite.config.mts, eslint.report.config.mjs or report.config.mjs writes a test glob of its own.
```

## docs/developer/architecture/1-overview.md

Lines 125 to 127, the shared and testUtils bullet:

```markdown
- shared's index exports VaultFiles, and its models are imported by path, as
  any models folder's are. testUtils has no index: tests import it by path, and
  its own imports are not checked, except the eval harness under
  src/testUtils/evals. The harness is source, so it enters packages through
  their index.
```

The file hard-wraps, so the replacement keeps its column.
