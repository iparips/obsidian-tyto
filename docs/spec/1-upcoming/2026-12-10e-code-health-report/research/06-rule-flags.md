---
created: 2026-12-10
updated: 2026-12-10
---

# Rule Flags

Five of the code-generation skill's countable rules map onto ESLint core rules. The folder limit needs a small script. The rest are judgement calls that no tool checks.

## Countable rules

| Rule in the skill                                          | Tool                                                   | Fit                                                                                         |
| ---------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| File: 120 lines of code, imports and doc comments excluded | ESLint max-lines, skipBlankLines and skipComments      | Close. It cannot skip imports, so a file near the limit with many imports is flagged early. |
| Function: 20 lines                                         | ESLint max-lines-per-function, same skip options       | Exact, once blanks and comments are skipped                                                 |
| Function: one level of branching                           | ESLint max-depth at 1, or sonarjs cognitive complexity | max-depth counts nested blocks, so 1 is the rule; cognitive complexity weighs nesting too   |
| A switch with many cases is a candidate                    | ESLint complexity, or sonarjs cyclomatic complexity    | Each case adds one, so a high count flags the switch                                        |
| Bundle parameters that travel together                     | ESLint max-params                                      | Proxy only: the skill names no number, so the limit is a choice                             |
| Package: 10 files                                          | a script counting non-test files per folder            | No lint rule counts files in a folder                                                       |

## Exemptions to carry

- Declaration-only files are exempt from the file limit: schemas, config and constants. An ESLint override block by path, or an eslint-disable at the top of the file with a reason, carries this.
- Tests folders follow the code-unit-tests skill, not these limits. The overrides should leave them out or give them their own limits.
- The skill says a limit with no checkpoint does not bite. These rules are that checkpoint, but turned on as errors at once they would fail on every file that already breaks them.

## Rules no tool checks

Naming, the building blocks, where state may change, one purpose per folder and comment discipline stay with review. A report that claims to cover the skill should say so, so a clean report is not read as full compliance.

## Ways to introduce them

1. Warnings in eslint.config.mjs, with lint's --max-warnings 0 lifted for these rules only. Simple, but verify then fails nothing and the warnings are easy to stop reading.
2. A separate ESLint config run by its own command, writing JSON that feeds the CSV import into the city. Keeps verify clean and puts the breaks on the map.
3. Errors with a per-file baseline of known breaks, shrinking as files are fixed. Strictest; needs a baseline file and a way to keep it honest.

The requirements should pick one. Option 2 matches the request most directly: the breaks are flagged and visible without blocking a build.
