# Running the Suite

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

It also runs the whole suite on a pull request, when it is marked ready for review and on each push while it stays ready, provided it touches src/model, src/engine or src/testUtils/evals. A draft or a fork's pull request never runs. The run is a check on the pull request that fails when a case fails, and it keeps one comment there holding the latest summary.

## Where results go

A run of several cases writes `evals/results/<time>-<commit>[-dirty]-<model>/`, which is gitignored. Open `report.html` in it: every case at a glance, failed ones first in a list at the top, each run with its assertions and a link to its log and the plugin's transcript. `results.json` holds the same verdicts for a script. `summary.md` holds them as markdown: the totals and how many cases passed every run, the median first answer and output rate across every call in the run, what every run spent between them, then per group a verdict table and a spend table naming each case's median and highest tokens, calls and model time, its refusals by kind and, for a priced model, its cost, then every broken assertion. The Evals workflow shows it on the run's Summary page. A single case prints each failed run's log to the console instead, unless `--report` asks for the folder.

Each log reads on its own: the case's test intent and rationale, what it was given, the utterances, numbered where there are several, a table of every assertion with what broke first, what the run spent and the refusals it met, and the vault diff.
