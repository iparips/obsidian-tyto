---
created: 2026-12-10
updated: 2026-12-10
---

# Coverage

Vitest's built-in coverage is the answer. Nothing else is worth weighing for a repo already on Vitest 4.

## Setup

- Coverage is off by default. Turn it on with coverage.enabled in vite.config.mts or --coverage on the command line.
- Two providers ship: v8, the default, and istanbul. Each is an optional package, @vitest/coverage-v8 or @vitest/coverage-istanbul, pinned to Vitest's version.
- Set coverage.include, for example src/**/*.{ts,tsx}. Vitest 4 removed coverage.all, so without include a file no test imports is missing from the report rather than shown at 0%.
- Exclude src/testUtils, the tests folders and declaration files, or they count as covered code.

## Which provider

- v8 needs a V8 runtime. The repo's test script runs vitest through its node shebang, so tests run under Node and v8 works. Istanbul is needed only if tests are moved onto Bun's own runtime with --bun.
- In Vitest 4, v8 remaps through the AST by default, and the project says this makes it as accurate as istanbul. That claim is the project's own; no independent benchmark was found.
- The old v8 fault of counting comments, blank lines and type declarations as coverable lines was fixed in April 2024 (vitest issue 5423). It is no reason to choose istanbul now.

## Reporters

- The defaults are text, html, clover and json, written to ./coverage.
- Add lcov. ccsh coverageimport reads it, and so does almost every CI service and editor gutter.
- html-spa and text-summary are also available. text-summary suits the verify output, where a full per-file table would bury the lint result.

## Thresholds

- Thresholds cover lines, functions, branches and statements. A positive value is a minimum percentage; a negative one is the most uncovered items allowed.
- thresholds.perFile checks each file on its own rather than the total.
- thresholds.autoUpdate rewrites the thresholds in the config as coverage rises, which makes them a ratchet. It edits a tracked file on every run that improves coverage, so it suits a deliberate command better than verify.

## Cost

Coverage slows the test run. That cost is not measured here; the requirements should decide whether coverage joins verify or runs as its own command.
