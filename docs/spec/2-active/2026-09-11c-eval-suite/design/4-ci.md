---
created: 2026-12-05
updated: 2026-12-05
---

# Design: Running The Suite Locally And In CI

## Goal

One script runs the suite on a laptop, a workflow beside build.yml runs it when dispatched by hand, and nothing in `bun run test`, `verify` or build.yml touches it (FR16, NFR1). Nothing runs it on a schedule or a pull request, since every run is paid for.

## Repo Changes Outside src

| File                            | Change                                                                                                                                                                               |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| package.json                    | `"evals": "vitest run --config vite.evals.config.mts"`; devDependencies yaml and diff                                                                                                |
| vite.evals.config.mts           | New: obsidian alias as vite.config.mts, include `src/testUtils/evals/**/*.eval.ts`, node environment, setupFiles node-window.ts, maxConcurrency EVAL_CONCURRENCY, testTimeout 900000 |
| .gitignore                      | `evals/results/`, and `evals/vault/.obsidian/*` except daily-notes.json, which opening the vault in Obsidian leaves beside it                                                        |
| .prettierignore                 | `evals/vault/`: the notes are fixture text, and a reflow changes what the model reads and what the tag fixture recorded                                                              |
| eslint.config.mjs               | vite.evals.config.mts joins the build-script override and allowDefaultProject; results-folder.ts and suite.eval.ts get no-nodejs-modules off, with the reason                        |
| AGENTS.md                       | `bun run evals` in the Build block, with when to run it                                                                                                                              |
| docs/architecture/1-overview.md | testUtils row: fakes, builders and the eval runner                                                                                                                                   |
| .github/workflows/evals.yml     | New, below                                                                                                                                                                           |

vite.config.mts keeps `src/**/*.{test,spec}.{ts,tsx}`, which no `.eval.ts` file matches.

## The Workflow

```yaml
# The eval suite: real model calls against the sample vault. Every run is paid
# for, so it runs only when dispatched by hand.
name: Evals

on:
  workflow_dispatch:

permissions:
  contents: read

jobs:
  # Without the secret this answers false and the eval job shows as skipped
  # rather than failed.
  key:
    runs-on: ubuntu-latest
    outputs:
      present: ${{ steps.check.outputs.present }}
    steps:
      - id: check
        env:
          MISTRAL_API_KEY: ${{ secrets.MISTRAL_API_KEY }}
        run: echo "present=$([ -n "$MISTRAL_API_KEY" ] && echo true || echo false)" >> "$GITHUB_OUTPUT"

  evals:
    needs: key
    if: needs.key.outputs.present == 'true'
    runs-on: ubuntu-latest
    timeout-minutes: 45
    steps:
      - uses: actions/checkout@v5
      - uses: oven-sh/setup-bun@v2
        with:
          bun-version: 1.3.13
      - run: bun install --frozen-lockfile
      - name: Run the eval suite
        env:
          MISTRAL_API_KEY: ${{ secrets.MISTRAL_API_KEY }}
        run: bun run evals
      - name: Keep the results
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: eval-results
          path: evals/results/
          retention-days: 90
```

## Results Folder

Written by ResultsFolder; its layout is in [2-failed-runs.md](results/2-failed-runs.md), and results.json with the commit and model it records is in [3-results-json.md](results/3-results-json.md).

## Cost

Eight seed cases at five runs and about six turn steps each is about 240 model calls a run, each carrying the system prompt and the reads of a 50-note vault. There is no recurring cost: a run happens only when someone starts one. The running-by-hand assumption in [decisions/2-requirements.md](../decisions/2-requirements.md) says when to revisit that.
