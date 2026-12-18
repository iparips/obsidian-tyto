---
created: 2026-12-18
updated: 2026-12-18
---

# Design: Updating The Dependencies

## Goal

Bun moves to 1.4.5 and every package not held back moves to its latest working release, in five commits each passing `bun run verify`. The one code-side change is tsconfig.json, which TypeScript 6 forces.

## Behaviour Change

| Concern               | Today                                 | New                                                     |
| --------------------- | ------------------------------------- | ------------------------------------------------------- |
| Plugin behaviour      | -                                     | Unchanged: no file under src changes                    |
| Release bundle        | Built by Bun 1.3.13, 326,371 bytes    | Built by Bun 1.4.5, 326,337 bytes, from the same source |
| TypeScript resolution | `moduleResolution` node, @types found | `moduleResolution` bundler, `types` names node          |
| Test runner           | Vitest 4.1.12                         | Vitest 5.1.2, the same tests and coverage gate          |

No sequence diagram, log point or new interface: no runtime path changes.

## The Updates

Tried in a scratch checkout under Bun 1.4.5 before this design was written, each against `bun run verify`.

| Package                     | Old     | New     | Kind  | Pin   | Verify                   |
| --------------------------- | ------- | ------- | ----- | ----- | ------------------------ |
| bun (packageManager)        | 1.3.13  | 1.4.5   | minor | exact | passes, lockfile same    |
| chrono-node                 | 2.10.1  | 2.10.3  | patch | exact | passes                   |
| minimatch                   | 11.0.10 | 11.0.17 | patch | caret | passes                   |
| preact                      | 11.2.0  | 11.3.0  | minor | caret | passes                   |
| @testing-library/user-event | 14.6.14 | 14.6.15 | patch | caret | passes                   |
| fallow, fallow-type-aware   | 3.57.0  | 3.59.0  | minor | exact | passes                   |
| prettier                    | 3.10.2  | 3.10.3  | patch | caret | passes                   |
| typescript-eslint           | 8.74.0  | 8.76.0  | minor | caret | passes                   |
| typescript                  | 5.9.3   | 6.0.3   | major | caret | passes with tsconfig fix |
| vitest, @vitest/coverage-v8 | 4.1.12  | 5.1.2   | major | as is | passes                   |
| @testing-library/jest-dom   | 6.10.0  | 8.0.0   | major | caret | passes                   |
| typescript                  | 6.0.3   | 7.1.2   | major | -     | held back, D1            |
| eslint                      | 9.39.5  | 10.17.0 | major | -     | held back, D2            |

A caret range's floor rises to the version installed. Bun's add command, given a bare version, writes an exact pin, so a caret package is added as `<pkg>@^<version>` and an exact one with `--exact`. Vitest keeps its caret and @vitest/coverage-v8 its exact pin, on one version.

## TypeScript 6's tsconfig Change

TypeScript 6 deprecates `moduleResolution` node10, failing `tsc` with TS5107, and stops loading every @types package by default. Without @types/node, typescript-eslint reads node:child_process and process as error types, and 13 no-unsafe errors follow in src/testUtils/evals.

tsconfig.json takes the two options tsconfig.type-aware.json already sets for fallow-type-aware's TypeScript 7:

```json
"moduleResolution": "bundler",
"types": ["node"],
```

The ignoreDeprecations option would silence TS5107 rather than fix it, and is not used. tsconfig.type-aware.json keeps its override, now matching its parent: removing it is a tidy-up.

## Unit Tests

None added or changed: no production method changes. The existing suite is the check, with the coverage gate unchanged.

## Build Order

Each commit passes `bun run verify`, with any reformatting it produces committed on its own after it. Every step runs under Bun 1.4.5, first on PATH, so the scripts' inner bun calls use it too. A CI run starts on the old pin: download bun-linux-x64.zip from the bun-v1.4.5 GitHub release and put its folder ahead of the rest.

1. Bun 1.4.5: the packageManager field in package.json, then `bun install` under 1.4.5. bun.lock does not change.
2. Every minor and patch update in the table, added as the Pin column says.
3. TypeScript 6.0.3, with the tsconfig.json change.
4. Vitest and @vitest/coverage-v8 5.1.2.
5. @testing-library/jest-dom 8.0.0, which needs Vitest 5.

## Out Of Scope

- The packages the requirements leave alone. The installed obsidian types are 1.16.0 against a `minAppVersion` of 1.13.0, which predates this change.
- @testing-library/jest-dom has no importer in src or the configs. Removing it is not an update, so it is noted in the pull request instead.
- The `eslint-plugin-n` override stays: @microsoft/eslint-plugin-sdl 1.1.0 is still the latest, and still pins eslint-plugin-n 17.10.3.
- tyto-code-health stays at 0.2.1, the newest tag on iparips/tyto-code-health-js.

## References

- [../1-requirements/1-requirements.md](../1-requirements/1-requirements.md) - what updates and the rules
- [2-decisions.md](2-decisions.md) - the two held-back majors
- tsconfig.json:9 - the `moduleResolution` line that changes
- tsconfig.type-aware.json:4 - the options tsconfig.json takes
- package.json:6 - the `packageManager` pin
