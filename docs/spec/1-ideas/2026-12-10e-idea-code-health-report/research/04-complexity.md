---
created: 2026-12-10
updated: 2026-12-10
---

# Complexity

Three maintained, free, local tools fit: CodeCharta's unifiedparser, FTA and eslint-plugin-sonarjs. ESLint's own complexity rule covers per-function cyclomatic complexity with nothing to install.

## Maintained tools

| Tool                  | What it measures                                                                              | Output          | Licence       | State, December 2026           |
| --------------------- | --------------------------------------------------------------------------------------------- | --------------- | ------------- | ------------------------------ |
| ccsh unifiedparser    | file complexity, logic complexity, per-function complexity, rloc and parameters, smells       | cc.json or CSV  | BSD-3-Clause  | 2.4.0, released 2026-11-10     |
| FTA (fta-cli)         | per-file cyclomatic complexity, Halstead metrics, line count, FTA score and a label           | table or JSON   | MIT           | 3.1.0, updated 2026-10-07      |
| eslint-plugin-sonarjs | cognitive complexity per function (S3776, on in recommended), cyclomatic per function (S1541) | ESLint messages | LGPL-3.0-only | 4.2.3, released 2026-11-25     |
| ESLint complexity     | cyclomatic complexity per function, against a maximum                                         | ESLint messages | MIT           | core rule, ships with ESLint 9 |

## How they differ

- unifiedparser is the only one whose numbers go straight into the city. Its per-function metrics arrive per file as max, min, mean and median, so it says which file holds the worst function but not which function.
- FTA is a Rust analyser built on swc, fast enough for every run. Its --score-cap, or score_cap in its config, fails the run when any file scores above the cap. Its JSON does not go into CodeCharta without a converter to CSV.
- The two ESLint routes name the function and line, which is what a fix needs. They run inside the existing eslint.config.mjs, so the editor shows them too.
- sonarjs's cognitive complexity weighs nesting, which matches the code-generation skill's one-level branching rule better than cyclomatic complexity does. Some of its other rules need type information, already set up through typescript-eslint.
- sonarjs is LGPL-3.0. As a dev dependency that never enters main.js this is fine under Tyto's AGPL-3.0 licence.

## Stale tools to skip

- typhonjs-escomplex: stuck at 0.1.0, last updated 2022, README still promises a "fall 18" release.
- es6-plato: HTML complexity and maintainability report built on typhonjs-escomplex. Last npm release 1.2.3, August 2019; no TypeScript.
- ts-complex: one release, 1.0.0 in May 2018, pinned to TypeScript 2.8, which predates optional chaining and import type.

## Hosted platforms

SonarQube Cloud, CodeScene and Codecov combine churn with complexity as hotspots, but each needs an account, and some are paid past a tier. fallow and CodeCharta do the same locally; see [08-other-dimensions.md](08-other-dimensions.md).
