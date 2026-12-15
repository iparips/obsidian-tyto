# Contributing

Tyto is an Obsidian plugin built with [Bun](https://bun.sh/) and TypeScript. Bun installs, tests and bundles, so no Node toolchain is needed.

## Prerequisites

- Bun 1.3.13, the version .github/workflows/build.yml pins. Another version builds, but only the pinned one reproduces a release's main.js.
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
- [Specs](docs/spec) - every feature's requirements and design, in 1-upcoming, 2-active and 3-archived

## Code Conventions

[AGENTS.md](AGENTS.md) holds the repo's conventions for code, tests and prompts, and the rules an agent follows here.

The general rules for code and tests live in [agent-config](https://github.com/iparips/agent-config), and AGENTS.md holds only what is specific to this repo:

- [code-generation](https://github.com/iparips/agent-config/tree/main/skills/code-generation) - size limits, naming, package layout, and how to edit existing code
- [code-unit-tests](https://github.com/iparips/agent-config/tree/main/skills/code-unit-tests) - choosing cases, test structure, mocking, and assertions
