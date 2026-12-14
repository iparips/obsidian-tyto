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
  // Sees a call through a union's type (D5). Complete, or the run fails rather than quietly degrading.
  "typeAware": { "enabled": true, "projects": ["tsconfig.json"], "require": "complete" },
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

`--type-aware` runs only with the fallow-type-aware companion at fallow's own version. Without it, fallow 3.57.0 prints a warning and falls back to syntactic analysis, reporting the union variants unchanged and dropping unused types from the list altogether: 28 findings vanished in the scratch run. `"require": "complete"` turns that fallback into a failure. The key also turns on type-aware coupling in fallow health, the report's fallow-health step: with no companion, health exits 2 as well. Coupling is a section of its own, not a finding the report ranks.

So the build adds fallow-type-aware 3.57.0 as a devDependency, pinned like fallow, and its lockfile entry. Whether it clears the union variants is unverified: downloading the package was refused in the design session. The build runs dead-code once with it and keeps the mode only if at least one union-variant finding below clears. If none clears, the build removes the package and the typeAware key, and records the result in [../3-decisions.md](../3-decisions.md)'s assumptions. Either way the report then lists what is left, and the owning sub-spec suppresses each after checking it is called through its union (D5).

### Union-variant candidates

The 28 unused class members in src outside testUtils, from the scratch run. Members marked union are called through their union's type, per D5; the rest need checking one by one.

| File                                                   | Members                                                   | Shape | Owner |
| ------------------------------------------------------ | --------------------------------------------------------- | ----- | ----- |
| src/engine/note-binding/target-resolution.ts           | hasFailed, noteOrNull, instructions on three variants     | union | 2     |
| src/engine/turn/ending/turn-step-outcome.ts            | EndedTurn.turnEnded                                       | union | 2     |
| src/model/calendar-span.ts                             | kind, hasFailed                                           | union | 4     |
| src/model/providers/models/stream-timing.ts            | kind on three variants                                    | union | 4     |
| src/model/relative-date-resolver.ts                    | UnresolvedDate.kind, hasFailed                            | union | 4     |
| src/shared/models/outcome.ts                           | Failure.wasCancelled, Cancelled.wasCancelled              | union | 4     |
| src/model/providers/models/tool-call.ts                | numberArgument                                            | check | 4     |
| src/search/models/glob-result.ts, search-hit.ts        | wasTrimmed, describePath                                  | check | 4     |
| src/session/transcript/models/transcript-record.ts     | StepRange.isEmpty, extendedTo, RecordedTurnStep.partNamed | check | 3     |
| src/session/views/hooks/recording-audio-graph.ts       | listenTo, readLevel, close                                | check | 3     |
| src/testUtils/evals: checked-assertion, panel-recorder | getKey, getAnswers                                        | check | 5     |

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
