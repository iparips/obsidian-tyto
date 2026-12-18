# #18: Update the dependencies

Issue: [#18](https://github.com/iparips/obsidian-tyto/issues/18)

## Motivation

Fifteen packages and Bun were behind their latest release. Each moves to its latest release that works with the rest of the stack, one green commit at a time, with no change in the plugin's behaviour.

## Outline

- Bun 1.3.13 to 1.4.5, first and on its own. bun.lock is unchanged, and no workflow or doc names the old version. The release bundle changes with the bundler: 326,371 bytes to 326,337 from the same source.
- TypeScript 6 forces the one config change: tsconfig.json moves to bundler module resolution and names node in its types list, as tsconfig.type-aware.json already did. Without it, tsc fails with TS5107 and lint finds 13 unsafe-type errors in src/testUtils/evals.
- No file under src changes, and no suppression is added. The eval suite does not run: no prompt, tool schema or turn loop changes.
- Vitest 5 declares an optional @types/node peer of 22 or later. @types/node stays on 20, as the issue asks; typecheck and the suite pass with it.
- @testing-library/jest-dom has no importer in src or the configs. It is updated, not removed, since removal is not an update.
- The eslint-plugin-n override still has its reason: @microsoft/eslint-plugin-sdl 1.1.0 is still the latest, and still pins eslint-plugin-n 17.10.3.
- No dependency added. tyto-code-health stays on 0.2.1, the newest tag.

## Packages Behind

`bun outdated` before the update listed fifteen packages: the twelve in the table below, eslint 9.39.5 (held back), @types/node 20.19.43 and tslib 2.4.0. The issue leaves the last two alone. Afterwards it lists only eslint, typescript 7, @types/node and tslib.

| Package                     | Old     | New     | Kind  |
| --------------------------- | ------- | ------- | ----- |
| bun (packageManager)        | 1.3.13  | 1.4.5   | minor |
| chrono-node                 | 2.10.1  | 2.10.3  | patch |
| minimatch                   | 11.0.10 | 11.0.17 | patch |
| preact                      | 11.2.0  | 11.3.0  | minor |
| @testing-library/user-event | 14.6.14 | 14.6.15 | patch |
| fallow                      | 3.57.0  | 3.59.0  | minor |
| fallow-type-aware           | 3.57.0  | 3.59.0  | minor |
| prettier                    | 3.10.2  | 3.10.3  | patch |
| typescript-eslint           | 8.74.0  | 8.76.0  | minor |
| typescript                  | 5.9.3   | 6.0.3   | major |
| vitest                      | 4.1.12  | 5.1.2   | major |
| @vitest/coverage-v8         | 4.1.12  | 5.1.2   | major |
| @testing-library/jest-dom   | 6.10.0  | 8.0.0   | major |

## Held Back

Both are open decisions for Ilya in the spec's 2-design/2-decisions.md.

- D1, typescript 7.1.2: typescript-eslint 8.76.0 supports TypeScript below 6.1, and with 7 installed `bun run lint` crashes loading its config.
- D2, eslint 10.17.0: ESLint 10 reports a long arrow function at its arrow, so the existing directives on four panel hooks no longer apply. eslint-plugin-obsidianmd's dependencies also declare ESLint 9 at most.

## Test Plan

- `bun run verify` passes after each commit under Bun 1.4.5: 2858 tests, the coverage gate, lint, fallow and the bundle.
- `bun run report:branch` lists no file.
- By hand, from the spec's acceptance criteria: the panel loads, a dictated edit lands, and a date question finds last Tuesday's daily note.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
