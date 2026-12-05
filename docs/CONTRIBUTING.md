# Contributing

Tyto is an Obsidian plugin built with [Bun](https://bun.sh/) and TypeScript. Bun handles install, test, and bundling, so no separate Node toolchain is needed.

## Prerequisites

- Bun 1.3.13, the version .github/workflows/build.yml pins. Another version builds and tests fine, but produces a different main.js, and a release is reproducible only against the pinned one.
- Obsidian 1.13.0 or newer on desktop, which is the manifest's minAppVersion
- A [Mistral API key](https://console.mistral.ai/)

## Setup

1. Install Bun
2. Clone this repository
3. Run `bun install` to install dependencies
4. Copy `.env.example` to `.env` and set `OBSIDIAN_VAULT_PATH`
5. Run `./install` to build the plugin and copy it into that vault

## Install Into a Vault

`.env` holds the target vault, and is gitignored so each machine sets its own:

```bash
cp .env.example .env
```

Set OBSIDIAN_VAULT_PATH to the folder containing your vault's `.obsidian` directory:

```
OBSIDIAN_VAULT_PATH=/Users/you/ObsidianVault/Personal
```

Then run the installer:

```bash
./install
```

It copies `main.js`, `manifest.json` and `styles.css` into `<vault>/.obsidian/plugins/<manifest id>`. Those three files are the plugin. The directory name must match the `id` in manifest.json (`tyto`), not the repository name, because Obsidian keys plugin settings and sync off that id. The script reads the id from the manifest, so it stays correct if the id changes.

Re-running it is safe. Your `data.json`, which holds the API key, is left where it is.

It builds first, so an install is never a stale bundle. A failing build aborts the install and leaves the previous one in place. Pass `--skip-tests` to build without the test suite when you want a faster loop.

Copying is the default because Obsidian Sync does not follow symlinks, so a linked install never reaches a phone. The vault gets the plugin's id through `community-plugins.json` but none of its files, which shows on mobile as a plugin that lists but will not enable, with nothing in the console. Check Settings, Sync on the phone has installed plugins enabled, or the files still will not travel.

A copy is a snapshot, not a link, so run `./install` again whenever the vault needs the current code.

## Install For Desktop Development

To skip that reinstall on every rebuild, link the repo instead:

```bash
./install --link
```

The link points at the repo itself, so a rebuild is picked up without reinstalling. It never reaches mobile.

Linking refuses to clobber a real directory, so remove a copied or Community Plugins install first:

```bash
rm -rf /path/to/vault/.obsidian/plugins/tyto
```

Then in Obsidian: turn off Restricted mode, refresh installed plugins, enable Tyto, and paste your Mistral API key into its settings.

## Build and Test

```bash
bun run test        # unit test suite
bun run lint        # eslint
bun run lint:fix    # eslint with autofix
bun run format      # prettier
bun run verify      # typecheck, test, lint, format, then bundle for development
bun run build       # the release bundle, minified
bun run build:dev   # the same bundle unminified, which is what verify runs
```

The build writes main.js at the repo root, next to manifest.json and styles.css. Those three files are the plugin.

`build` is the bundle alone because the community directory's scan calls it to rebuild from source and compare the result against the released main.js. `verify` is the one to run by hand.

Two bundles, because the one worth shipping is the one worth debugging least. `build` minifies, which is about half the size and is what CI, a release and the directory's scan all produce. `build:dev` does not, so a stack trace from an installed development build still names its functions, and `./install` uses it for the same reason.

After a rebuild, reload the plugin: toggle it off and on in Community plugins, or run "Reload app without saving".

## Run The Evals

The eval suite drives the shipped engine and the real Mistral model over an invented sample vault in `evals/vault`, then checks what each run did to the notes and the conversation. Every run is paid for, so nothing runs it automatically: `bun run test` and `verify` leave it out.

It needs a Mistral key, in `.env` beside OBSIDIAN_VAULT_PATH or in the shell:

```text
MISTRAL_API_KEY=your-key
```

Without one, every case is skipped rather than failed.

```bash
bun run evals                                                # every case, each at its own run count
EVAL_CASE=mornington-walk EVAL_RUNS=1 bun run evals           # one case, once: a few model calls
EVAL_CASE=mornington-walk,shopping-oat-milk bun run evals     # several cases, comma-separated
EVAL_CASE=mornington-walk EVAL_RUNS=1 bun run evals --report  # one case, writing the results folder
EVAL_MODEL=mistral-medium-latest bun run evals                # another model on the Mistral API, for this run only
EVAL_REASONING=high bun run evals                             # a reasoning_effort the model offers, in place of the pinned low
MISTRAL_API_KEY= bun run evals                                # skip every case, even with a key in .env
```

A full run is about 240 model calls. Try a single case first. A misspelt case id fails before any call is made.

The Evals workflow runs the same suite in GitHub Actions, started by hand from the Actions tab or with `gh workflow run evals.yml -f model=<id> -f reasoning=<effort> -f case=<ids> -f runs=<n>`. Every input is optional. It reads the key from the `MISTRAL_API_KEY` secret of the `CI` environment and uploads the results folder as the run's artifact.

How a run works, the sample vault and how to investigate a failure are in [docs/evals](evals/1-index.md).

### Where results go

A run of several cases writes `evals/results/<time>-<commit>[-dirty]-<model>/`, which is gitignored. Open `report.html` in it: every case at a glance, failed ones first in a list at the top, each run with its assertions and a link to its log and the plugin's transcript. `results.json` holds the same verdicts for a script. `summary.md` holds them as markdown with every broken assertion, and the Evals workflow shows it on the run's Summary page. A single case prints each failed run's log to the console instead, unless `--report` asks for the folder.

Each log reads on its own: the case's test intent and rationale, what it was given, the utterance, a table of every assertion with what broke first, and the vault diff.

### Adding a case

A case is a YAML file in `evals/cases/<group>/`, and its file name is its id. [The case format](spec/3-archived/2026-09-11c-eval-suite/design/cases/2-case-format.md) lists every field. Two rules keep a case honest:

- Assert only what no good answer can do without. Where the model has another route to the right result, check the result and leave the route free.
- Every note in `evals/vault` is invented. Never copy a note from a real vault or a session transcript into it.

## Code Conventions

- Tests use Vitest, in a tests/ folder beside the code under test
- Prettier and eslint run as part of `bun run verify`, so commit formatted code
- Specs live under docs/spec, one folder per feature

Working with an AI agent: see [AGENTS.md](../AGENTS.md).

## Releasing

See [RELEASE.md](RELEASE.md).
