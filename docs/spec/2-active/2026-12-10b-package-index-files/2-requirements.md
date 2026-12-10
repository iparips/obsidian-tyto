---
created: 2026-12-10
updated: 2026-12-10
---

# Package Index Files: Requirements

## Motivation

The main packages should make sense from browsing the file tree. Today they do not. A package root mixes the classes other packages use with the ones only it uses, and nothing in the tree says which is which. A reader opens file after file to find a package's entry points.

An index.ts at the top of each package, holding re-exports only, is the first file a reader sees there. It lists what the package offers, so the rest of the folder reads as its internals.

It also gives the overview's rule something to check against. The overview says code outside wiring "codes against what its own package already exposes", but nothing records what a package exposes. 84 production files, 240 with tests, reach across packages straight to a file path, such as ../../model/providers/types.

## Prerequisites

- 2026-12-10-closing-the-package-cycles, in docs/spec/2-active. It closes the model-engine and engine-session cycles. Not built: src/model still imports from src/engine, and src/engine from src/session. A barrel over an open cycle can load a class before it is defined, so this spec starts once both cycles are closed.

## In Scope

- An index.ts in each top-level package under src, re-exporting the classes, types and constants other packages import. Shared is the exception: it holds only models, so it gets none.
- An index.ts in each subfolder that code outside its top-level package imports from, other than the excluded folders below.
- Excluded folders get no index: tests, models and everything under testUtils/evals. Code outside a package keeps importing models by file path (D1).
- A views folder that code outside its package imports from gets an index listing its top-level view, and the package index does not re-export it (D1).
- An index.ts holds re-exports only. The two that hold code today move it into named files: Recorder and Utterance (Recorder) out of src/recorder/index.ts, PromptFactory (Model Prompt) out of src/model/prompt/index.ts (D5).
- Every import that crosses a top-level package goes through an index rather than a file path (D2), wiring included (D3). Only the package's own index is an entry point (D6): it re-exports what its subfolders' indexes list. Imports within a package stay direct, so a package never imports its own index.
- A lint rule that fails an import reaching past another package's index (D2), allowing models by path and the views index. eslint-plugin-obsidianmd's recommended config already sets @typescript-eslint/no-restricted-imports with its own bans; a second block for that rule replaces them rather than adding to them, so the new rule merges with those options or uses another rule.
- The overview gains the rule, beside Who May Construct, and CLAUDE.md's Package Layout section names it.
- No behaviour change. The unit suite and the release 3 fixture test pass, with only import lines changed.

## Out Of Scope

- Moving or renaming any class to fit the index. A class whose placement looks wrong once its index lists it is a separate change. QuestionRequest (Session Views), read by a session service, is the one known so far.
- An index for testUtils, or lint over it. Only tests import it, and the overview leaves its status open.

## Decisions

See [3-decisions.md](3-decisions.md).

## References

### Task

- src/model/prompt/index.ts - open first: the existing index that mixes a class with a re-export, and its comment on why a caller should enter through one file
- src/recorder/index.ts - the other existing index, holding code
- eslint.config.mjs - where the import rule goes; its no-restricted-imports override at lines 74-83 shows how the obsidianmd config's rule is set today

### Project

- [../2026-12-10-closing-the-package-cycles/2-requirements.md](../2026-12-10-closing-the-package-cycles/2-requirements.md) - the prerequisite, and which values move to close each cycle

### Architecture

- [docs/developer/architecture/1-overview.md](../../../developer/architecture/1-overview.md) - Who May Construct, the rule this one sits beside, and the package list the indexes follow
