---
created: 2026-12-15
updated: 2026-12-15
---

# Decisions On Behaviour: Code Health Report Library

What the library honours from the repo, and what happens when a tool is left out. D numbers run on into the design's decisions.

## Decisions

### D4: Does the report's ESLint rule set ship with the library? [resolved 2026-12-15]

Each repo owns its rules, and the library reports whatever warnings that ESLint config produces. No preset ships. The user.

eslint.report.config.mjs encodes the code-generation skill's limits, and scripts/eslint/function-length-outside-describe.mjs is a custom rule so test describes do not count. The page reads any ESLint JSON, so it works with any rules.

Scenario: a second repo adopts the report and wants the same warnings Tyto sees.

- Stays in Tyto: the repo copies the config and the custom rule, and the two drift.
- Optional preset: the repo imports the library's preset and passes its own test globs.

| Option                         | Cost                                                                             |
| ------------------------------ | -------------------------------------------------------------------------------- |
| Each repo owns its rules       | Copying, then drift between repos                                                |
| Optional preset in the library | A library version bump can change a repo's warnings; the library carries a style |

Recommend the optional preset, exported apart from the command, so a repo with its own rules ignores it.

### D5: Can a repo leave a tool out? [resolved 2026-12-15]

Steps switch off in config. A switched-off step shows as not run on the page and in priorities.md, and the exit code ignores it. The user.

A repo may not use Vitest, or may not want fallow's security scan. Today a step that does not run counts as failed and the command exits 1.

Scenario: a repo with no tests runs the report.

- Every tool required: coverage fails every run, and the exit code is always 1.
- Steps switch off in config: coverage shows as not run on the page and in priorities.md, and the exit code ignores it.

| Option                     | Cost                                                                      |
| -------------------------- | ------------------------------------------------------------------------- |
| Every tool required        | Repos missing a tool cannot get a clean exit                              |
| Steps switch off in config | A third outcome, off, beside ran and failed; one more setting to document |

Recommend steps switch off in config. The page already handles an input that did not run.

### D6: Which ESLint rules does the priority ranking weigh lighter? [resolved 2026-12-15]

A per-rule weights map in config. Every ESLint warning counts at the default 10 unless the map gives its rule another weight, up or down. Tyto lists no-restricted-syntax and naming-convention at 3, so its ranking is unchanged, and priorities.md names the configured overrides in its score line. The user.

The ranking counts most ESLint warnings at 10, but Tyto's naming-convention and no-restricted-syntax (loops) rules at 3, as a rename or a one-line rewrite. Those two rule ids are written into the library's code, and priorities.md names them in its score line. D4 says the repo owns its rules.

Scenario: a second repo has no naming rule but its own cheap rule, prefer-const.

- Stays in the library: prefer-const counts at 10, and priorities.md describes a naming rule the repo does not have.
- From config: the repo lists prefer-const as light, and Tyto lists its two. With no list, every warning counts at 10.
- Dropped: every warning counts at 10 in every repo, and Tyto's ranking moves.

| Option                  | Cost                                                              |
| ----------------------- | ----------------------------------------------------------------- |
| Stays in the library    | Tyto's rule ids inside a library meant to honour any repo's rules |
| Light rules from config | One more setting; Tyto's ranking unchanged                        |
| Dropped                 | Tyto's priorities reorder, and the acceptance check on them fails |

Recommended light rules from config. The per-rule map came up in discussion: it also lets a repo weigh a rule heavier.

### D7: With coverage switched off, does fallow health still run? [resolved 2026-12-15]

Health runs without coverage when coverage is switched off, and its complexity findings still show. The user.

fallow health takes coverage to compute change risk (CRAP), so today it waits on the coverage step and is skipped when coverage does not run. Health also feeds the Complexity category.

Scenario: a repo with no tests switches coverage off.

- Runs without coverage: Complexity shows fallow's findings; no file is coloured by CRAP, since the page already drops CRAP where coverage measured nothing.
- Skipped with it: Complexity says not run, and the repo loses it as well as coverage.

| Option                | Cost                                                                  |
| --------------------- | --------------------------------------------------------------------- |
| Runs without coverage | Two ways to run health; its findings differ with and without coverage |
| Skipped with coverage | A repo without tests loses complexity, the category it may need most  |

Recommend it runs without coverage.

## Assumptions

- Category levels and priority weights stay fixed, since they encode the same limits in every repo that follows the code-generation skill. If a repo sits far from those limits and sees everything red, an override joins the config.
- fallow's JSON shape holds within a minor version. The library pins the fallow range its readers were tested against; if fallow changes the shape inside that range, the page shows wrong figures rather than failing, so the readers should fail loudly on a missing field.
- Consumers are git repos of TypeScript or JavaScript. fallow analyses nothing else, so the scope globs need no language setting beyond file extensions.
