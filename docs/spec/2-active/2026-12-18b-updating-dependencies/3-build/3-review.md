---
created: 2026-12-18
updated: 2026-12-18
---

# Review Notes: Updating The Dependencies

## Build Review

2026-12-18. The reviewer said ready, with one finding to carry into the pull request; with it recorded, the build is ready. Test coverage: [4-review-test-coverage.md](4-review-test-coverage.md).

The change runs from base commit 569a151a to 19486388: package.json, bun.lock and tsconfig.json, with no file under src touched.

### Build-1: Vitest 5.1.2 declares an @types/node peer range the repo does not meet [fixed]

bun.lock:812 gives vitest 5.1.2 an optional peer of `^22.0.0 || >=24.0.0` for @types/node, and package.json keeps @types/node on `^20.0.0`, installed as 20.19.43. The requirements' assumption says a peer range left unmet where verify passes is named in the pull request, and neither the design's table nor the handoff records this one. No other changed package leaves a peer unmet: jest-dom 8.0.0 wants Vitest 5 and @testing-library/dom 10, both installed.

Fixed: recorded here for the pull request's description, which must name it. @types/node stays on 20, since the requirements put it out of scope.

### Build-2: The typescript-eslint packages that eslint-plugin-obsidianmd loads stay on 8.74.0 [rejected]

eslint-plugin-obsidianmd 0.6.0 asks for @typescript-eslint/utils `^8.46.0`, and bun.lock:208 keeps that at 8.74.0, so lint loads two typescript-eslint versions beside 8.76.0. Both declare typescript `>=4.8.4 <6.1.0`, so both support TypeScript 6.0.3, and verify passes.

Rejected: the requirements update the packages `bun outdated` lists, not transitive ones. Deleting the stale lock entries and reinstalling was tried and re-resolved about 40 unrelated packages, vite and rolldown among them, so it was reverted.

### Build-3: The typescript caret range admits releases typescript-eslint does not support [rejected]

package.json:45 reads `^6.0.3`, which a fresh resolve could take to 6.1, outside typescript-eslint's `<6.1.0` peer range.

Rejected: the requirements keep caret ranges caret, every workflow installs with `--frozen-lockfile`, and a later update to 6.1 would fail verify where the contributor applying it sees it.

### Checks

| Check             | Result                                                                                                                                             |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Spec delta        | Pass. Each table row in 1-design.md matches package.json and bun.lock, pins as the Pin column says; tsconfig.json takes bundler and the node types |
| Unrequested edits | Pass. No change outside package.json, bun.lock, tsconfig.json and the spec folder                                                                  |
| New branch tests  | Not applicable: no production branch added; the coverage file holds the suite run                                                                  |
| Leftovers         | Pass. None in the three changed files                                                                                                              |
| Rules             | Not applicable: code-generation and code-unit-tests were loaded, but no source or test file changed                                                |
| Repo rules        | Pass. `bun run report:branch` against origin/main lists 0 files; no suppression added                                                              |
| Suppressions      | Pass. No eslint-disable, fallow-ignore, v8 ignore or loosened config; ignoreDeprecations not used                                                  |
| Line moves        | Pass. The cleared TS5107 and no-unsafe errors are fixed by real resolution settings, not silenced                                                  |
| Gate              | Pass. `bun run verify` under Bun 1.4.5 on 19486388: 2858 tests passed, 1 skipped, no reformatting                                                  |

`bun outdated` under Bun 1.4.5 lists only @types/node, eslint, tslib and typescript, each left alone by the requirements or held back as D1 and D2. No workflow or doc names Bun 1.3.13: every workflow reads the pin through setup-bun's `bun-version-file`.

### Open questions

- D1 and D2 in 2-design/2-decisions.md stay open for Ilya; the build took both recommendations, holding TypeScript 7 and ESLint 10 back.

### Pre-existing

- tyto-code-health 0.2.1 pulls its own fallow 3.57.0, beside the project's 3.59.0. Named, not fixed: tyto-code-health is out of scope.
