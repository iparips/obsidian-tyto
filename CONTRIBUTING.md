# Contributing

Tyto is an Obsidian plugin built with [Bun](https://bun.sh/) and TypeScript. Bun installs, tests and bundles, so no Node toolchain is needed.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Setup](#setup)
3. [Day to Day](#day-to-day)
4. [Developer Docs](#developer-docs)
5. [Code Conventions](#code-conventions)
6. [Package Layout](#package-layout)
7. [Tests](#tests)
8. [Code Review](#code-review)

## Prerequisites

- Bun at the version package.json names in packageManager, which every workflow installs. Another version builds, but only the pinned one reproduces a release's main.js.
- Obsidian 1.13.0 or newer
- A [Mistral API key](https://console.mistral.ai/)

## Setup

1. Clone this repository, and run `bun install`.
2. Copy `.env.example` to `.env`, and set `OBSIDIAN_VAULT_PATH` to your vault.
3. Run `./install` to build the plugin and copy it into that vault.

## Day to Day

```bash
bun run test     # unit suite
bun run verify   # typecheck, tests with the coverage gate, lint, fallow, format, then bundle for development
./install        # build and copy into the vault in .env
```

Run `verify` before a commit. After a reinstall, toggle the plugin off and on in Obsidian.

## Developer Docs

- [Building and installing](docs/developer/1-building-and-installing.md) - every build command, installing to a phone, and linking for desktop development
- [Releasing](docs/developer/2-releasing.md) - cutting a release and checking its assets
- [Architecture](docs/developer/architecture/1-overview.md) - the packages, the rules across them, and how a turn runs
- [Evals](docs/developer/evals/1-index.md) - running the suite against the real model, writing a case, and investigating a failure
- [Code health report](docs/developer/3-code-health-report.md) - running bun run report, Tyto's report settings, and where the report's own README is, and judging a branch
- [Manual testing](docs/developer/manual-testing/1-index.md) - scenarios to run by hand, and debugging on a phone
- [Specs](docs/spec) - every feature's requirements and design, in 1-ideas, 2-active and 3-archived

## Code Conventions

The general rules for code and tests live in [agent-config](https://github.com/iparips/agent-config), and this file holds only what is specific to this repo:

- [code-generation](https://github.com/iparips/agent-config/tree/main/skills/code-generation) - size limits, naming, package layout, and how to edit existing code
- [code-unit-tests](https://github.com/iparips/agent-config/tree/main/skills/code-unit-tests) - choosing cases, test structure, mocking, and assertions

This repo adds:

- A repository is any holder of state across calls, and its package states the scope. Everything under engine/turn/repositories dies with the turn; the session-scoped PathsReturnedByVaultRepository lives in TurnOpener.
- Anything about commands carries the Obsidian prefix once it leaves commands/. A value read by both the model and the panel has descriptionForModel and descriptionForUser.

## Package Layout

[docs/developer/architecture/1-overview.md](docs/developer/architecture/1-overview.md) owns it: what each package holds and which way dependencies run. The layout within a package sits in the subsystem file that governs it, so engine's folders are in 4-the-turn.md. Read the overview before adding a file.

Three rules from it are worth stating here, because all three are checkable by reading a path and all three are easy to break by accident.

- A file may construct a class from another package only if its path starts with src/wiring. Everything else codes against what the package already exposes.
- Nothing outside a views/ folder imports Preact.
- Code outside a package imports from its index.ts, a model by its file path, and a views folder through views/index.ts. Lint fails any other path into a package.

## Tests

- Vitest, in a tests/ folder beside the code under test. Vitest matches on filename, not directory, so the folder needs no configuration.
- Use the helpers in src/testUtils rather than writing new fakes.

## Code Review

The rules a review of a change here applies, on top of code-generation and code-unit-tests. A change meets them before it is handed to review.

- Run `bun run report:branch` once, when the task is complete and before handing it to review. Fix the files reports/priorities.md lists in ranked order, top first.
- `bun run report:branch` on the final tree leaves reports/priorities.md listing no file. Its judge findings are a model's: one rejected against the code, with evidence, counts as cleared.
- No suppression lands without Ilya's decision, per No Suppression Without Ilya's Decision below.
- A fix meets the rule's intent, not only its count. A function split into parts always called together, or a body moved to a helper with one caller, works around a limit rather than fixing it.

### No Suppression Without Ilya's Decision

lint and verify fail on every ESLint, fallow and coverage finding in src. Never get a finding past them with a suppression Ilya has not approved.

- A suppression is any of: an eslint-disable comment, a fallow-ignore comment, a v8 ignore comment, or a config change that raises a limit, turns a rule off or excludes a file.
- Fix the finding instead. Where no genuine fix exists, stop and ask, or record a decision in the spec's decisions file and leave it open.
- A suppression lands only where a decision Ilya answered explicitly names its site. A decision taken by default does not count.
- The comment states the reason that decision gives, and the build review lists every suppression the branch adds against its decision.
