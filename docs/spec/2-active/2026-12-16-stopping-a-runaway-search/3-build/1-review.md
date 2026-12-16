---
created: 2026-12-16
updated: 2026-12-16
---

# Review: Build

## Handoff to Review

2026-12-16. Built from ee11ce6f. `bun run verify` passed on the last commit.

- The unsupported text and grep_notes's pattern description no longer name `\e`. RE2JS.translateRegExp (re2js) turns `\e` into a plain `e`, so RE2 never refuses it; a scratch run showed it. Fixed in 3-changed-members.md and 1-requirements.md.
- Both texts say "lookaheads such as (?=x) and (?!x), lookbehinds" rather than writing a lookbehind's syntax. The obsidianmd/regex-lookbehind lint rule reads `(?<=` in any string literal as a lookbehind, and a suppression would need Ilya's decision.
- The timing tests use smaller inputs than 4-unit-tests.md named: a 1,200-character line for the dentist pattern, eight words for `(\w+\s?)+$`, and 26 a's for `(a+)+b`. On Node 24, today's RegExp code takes 6 to 10 seconds on each of these, inside vitest's 10-second timeout, and each test failed against it before the change. A 3,000-character line would have run for hours. The plan is updated to match.
- SearchPattern.compile (Search) catches through SearchPattern.compileWithRE2 and SearchPattern.asRefusal, so neither method nests a branch inside its catch.
- `bun run report:branch` ran with its judge failing: the nested Claude it calls is not logged in on the CI runner. The deterministic report lists no file.

Findings cleared:

- obsidianmd/regex-lookbehind, the unsupported text (src/search/search-pattern.ts) and the pattern description (src/engine/tools/schemas/search-tool-schemas.ts): reworded so neither writes `(?<=` or `(?<!`
- max-depth, SearchPattern.compile (src/search/search-pattern.ts): moved the catch into SearchPattern.compileWithRE2, and its type check into SearchPattern.asRefusal
