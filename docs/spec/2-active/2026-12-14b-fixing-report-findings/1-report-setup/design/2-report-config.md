---
created: 2026-12-14
updated: 2026-12-14
---

# Report Config

## The Fallow Config File

One file, .fallowrc.jsonc at the repo root (new). fallow discovers it from the project root on every command, so bun run report, and the verify and CI steps sub-spec 6 adds, read it the same way with no flag. JSONC rather than JSON so each key carries its reason, as eslint.config.mjs's blocks do. A run that passes `--config`, `--no-type-aware` or `--production` would read it differently; sub-spec 6 passes none of them.

```jsonc
{
  "$schema": "./node_modules/fallow/schema.json",
  // vite.evals.config.mts runs these; fallow reads only vite.config.mts (D15).
  "supportEntry": ["src/testUtils/evals/**/*.eval.ts", "src/testUtils/evals/node-window.ts"],
  // Outside src and not read by any config fallow loads, so not analysed at all (D17).
  "ignorePatterns": ["scripts/**", "version-bump.mjs"],
  // The root configs feed the module graph, so they are analysed but report nothing (D17).
  "ignoreFindings": ["!src/**"],
  // package.json is the follow-up spec's (D17), and ignoreFindings cannot hide a manifest finding.
  "rules": {
    "unused-dev-dependencies": "off",
    "unlisted-dependencies": "off",
    "unlisted-binaries": "off",
  },
  // A describe only groups tests, and the ESLint report holds every it, hook and helper to 20 lines.
  // Without this, ignorePatterns surfaces 218 describe blocks as large functions (D1.6).
  "health": {
    "thresholdOverrides": [
      { "files": ["src/**/tests/**", "src/testUtils/**"], "maxUnitSize": 100000 },
    ],
  },
  // Sees a call through a union's type (D5). TypeScript 7 drops the node resolution tsconfig.json uses.
  // Best effort, since coupling and the fakes' dynamic access never resolve completely (D1.5).
  "typeAware": { "enabled": true, "projects": ["tsconfig.type-aware.json"] },
}
```

### Why the scope takes three keys

Measured on a scratch copy of HEAD, 2026-12-14, fallow 3.57.0. Each key removes what the one above it cannot.

| Key                 | Removes                                                                                                  | Why not another key                                                                                  |
| ------------------- | -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| ignorePatterns      | scripts' unused files, CRAP findings and LINE_COVERAGE_FLOOR; version-bump.mjs's two security candidates | security has no path setting, so only exclusion reaches version-bump.mjs                             |
| ignoreFindings !src | eslint.report.config.mjs and vite.evals.config.mts as unused files                                       | ignorePatterns on root configs drops vite.config.mts's alias: 33 false findings in the obsidian mock |
| rules off           | fallow and tslib unused, vite and claude unlisted                                                        | manifest findings stay visible whatever ignoreFindings says                                          |

With all three, dead-code reports src alone: 9 unused exports, 28 unused types, 51 unused class members and the TurnSpendReport duplicate export sub-spec 3 owns. health, dupes and security list src files only. unused-dependencies stays on, since it has no finding today.

### Type-aware mode needs a second package, and reaches health too

`--type-aware` runs only with the fallow-type-aware companion at fallow's own version, so the build adds it as a devDependency, pinned like fallow. Without it, fallow 3.57.0 warns and falls back to syntactic analysis. The key also turns on type-aware coupling in fallow health, a section the report does not rank.

The companion's TypeScript 7 cannot read tsconfig.json, so fallow reads tsconfig.type-aware.json, which extends it. D1.5 in [../3-decisions.md](../3-decisions.md) gives why, and why the mode runs at best effort rather than complete.

### Union-variant candidates

The build's type-aware run clears 32 of the 51 unused class members: every union variant, every member the design left to check but numberArgument, and four fake members. Two src members remain, both abstained for dynamic member access, plus the 17 fake members D14 suppresses.

| File                                         | Member                        | Owner |
| -------------------------------------------- | ----------------------------- | ----- |
| src/engine/note-binding/target-resolution.ts | ResolutionFailed.instructions | 2     |
| src/model/providers/models/tool-call.ts      | numberArgument                | 4     |

The mode also clears the 28 unused types, since a type named in an exported signature is public API. The owning sub-spec checks each remaining member against D5 before suppressing it.

## ESLint Report Config

Two edits to eslint.report.config.mjs, nothing else.

| Concern             | Today                             | New                                                                    |
| ------------------- | --------------------------------- | ---------------------------------------------------------------------- |
| Fn filter, line 37  | ^on[A-Z]                          | ^(on[A-Z] or current$), written as one regex: a Preact ref's field, D7 |
| Test block, line 59 | RULES unchanged, so max-lines 120 | max-lines overridden to 240, same options, D11                         |

The filter's regex is `^(on[A-Z]|current$)`. The test block's files are TESTS, which holds src/testUtils as well as tests folders, so the 240 limit reaches the helpers too.

eslint.config.mjs does not run the naming rule yet, so D7's second config gains the filter when sub-spec 6 promotes the rule.

## Docs

Two bullets in docs/developer/3-code-health-report.md change. Line 56 becomes:

```markdown
- fallow health takes the measured coverage, so its change risk (CRAP) uses real figures. Every fallow command reads .fallowrc.jsonc at the repo root: it reports findings in src only, declares the eval harness's entry files, and turns on type-aware analysis. It still analyses tests.
```

Line 58's second and fourth sentences become, the rest unchanged:

```markdown
It also flags loops, more than one class a file, parameter reassignment, Result and Verdict type names, and function-valued parameters and properties without the Fn suffix, other than on-prefixed props and a ref's current.
```

```markdown
It lints test files too, at 240 lines a file, twice the source limit.
```

If the build drops type-aware mode, line 56 loses its last clause but one.
