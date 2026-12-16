---
created: 2026-12-16
updated: 2026-12-16
---

# Decisions: Design

D1 to D3, in [../1-requirements/3-decisions.md](../1-requirements/3-decisions.md), settled the approach. The design raised D4 for the worker it no longer has, and raises none for re2js.

## Decisions

### D4: May one test helper import Node's worker threads, or should no unit test run a real worker? [resolved 2026-12-16]

Falls away. The answer to D1 replaced the worker with re2js, so no test starts a thread and no lint rule needs an exemption. Ilya.

## Assumptions

- RE2JS.matchAll (re2js) reports index in UTF-16 code units on a string input, as String.matchAll (JavaScript) does. The design review read it in re2js 2.11.0's built source, which sets index from Matcher.start (re2js) over a UTF-16 input, but could not run it, since no JavaScript runtime is allowed in CI. The emoji test in NoteGrep.find (Search) checks it. If it counts code points, every excerpt after an astral character shifts, and NoteGrep.scan converts the offsets.
- RE2JS.translateRegExp (re2js) given a RegExp keeps every ordinary pattern's matches: its README lists `.`, `\s`, named groups and `\u` escapes as translated to their JavaScript meaning. Today's grep and tag tests run unchanged as the check. A test that fails names a construct to add to the refused list in the description.
- re2js's case folding, which follows Unicode as a RegExp with the u flag does, changes no result a user would notice. The difference is letters such as ſ matching s.
- bun build bundles re2js's CommonJS or ES module entry into main.js without a dependency the plugin cannot ship. Build task 4 checks the minified bundle.
