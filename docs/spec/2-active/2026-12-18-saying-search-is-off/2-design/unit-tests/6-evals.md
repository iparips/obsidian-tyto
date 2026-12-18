---
created: 2026-12-18
updated: 2026-12-18
---

# Unit Tests: The Eval Harness

## GivenParser (Evals)

### parse

Tests in src/testUtils/evals/case/parse/tests/eval-case-parser.test.ts, and the malformed case in eval-case-parser-malformed.test.ts.

```text
searchEnabled = has('search_enabled') ? readBoolean('search_enabled') : true
```

```text
complete case
  reads search_enabled: false into searchEnabled
case giving only the required fields
  defaults searchEnabled to true
search_enabled not true or false
  fails naming given.search_enabled
```

The complete-case test gains search_enabled: false in its given and searchEnabled: false in its expected case; the defaults test adds searchEnabled to the values it lists.

## EvalSettings (Evals)

### build

Tests in src/testUtils/evals/run/tests/eval-settings.test.ts.

```text
searchEnabled: evalCase.searchEnabled
```

```text
case giving nothing
  turns search on, as the suite-settings test already asserts
case turning search off
  turns search off
```

## GivenSection (Evals)

### build

Tests in src/testUtils/evals/results/tests/given-section.test.ts.

```text
after the open mode line: "- Search: off" when not searchEnabled
```

```text
case turning search off
  prints "- Search: off" after the open mode
case leaving search on
  prints no search line, as today
```

## The Seed Cases

src/testUtils/evals/case/tests/seed-cases.test.ts lists every case id the suite parses, so it gains the three new ids. The build found this list; the plan above had missed it.
