---
created: 2026-12-10
updated: 2026-12-10
---

# Model Judge

The rules [07-ddd-checks.md](07-ddd-checks.md) leaves to review can go to a model instead, as a judge reading the code against the code-generation skill. Deterministic checks come first and stay authoritative; the judge covers only what they cannot, and its findings are advisory.

## Rules for the judge

- The right block for the rule, and whether the business rule can be said aloud from the names.
- One level of abstraction per function.
- A method named for every effect it has; method names that are not verbs, where a verb list gives false flags.
- A nullable or boolean that should be a union of named states.
- Pass-through layers, and collaborators passed where data would do.
- Comments that fail the deletion test, or restate the code.
- One purpose per folder, and a package named after the service that owns it.
- Heuristic flags from the deterministic checks, confirmed or dismissed before they reach the report.

## Shape of a judge run

1. Pick the unit. A folder with its files is the natural one: the block and package rules need siblings in view, and Tyto has 93 folders against about 357 files.
2. Send the skill's text as the rubric, the unit's code, and the deterministic findings for that unit.
3. Ask for strict JSON: rule, file, line or symbol, verdict, one-sentence reason, confidence.
4. Cache each verdict by a hash of the unit's code, the rubric and the model. A rerun judges only what changed.
5. Write the verdicts into the same per-file report as every other check, marked as judged.

## Keeping the judge honest

- Its first output is a hypothesis. Label a sample of verdicts by hand before trusting the rest, as the eval suite does for Tyto's own behaviour.
- A model varies between runs. Run each unit more than once, or keep only verdicts above a confidence floor, and report agreement.
- Pin the model and the rubric hash in the report, so two reports are comparable only when both match.
- The rubric is the skill as it stands. A skill edit invalidates the cache, which is correct: the rules changed.

## Size of a run

The non-test source is about 790 KB, roughly 200,000 tokens. The code-generation skill and its references are about 35 KB, roughly 9,000 tokens, sent once per unit. A full run by folder is therefore about 1 million input tokens, mostly the repeated rubric, which prompt caching discounts. These are estimates from file sizes, not a measured run.

## Who runs the model

A judge needs a model, and that collides with the no-cost, no-login constraint. Each option gives up something:

1. Claude Code run headless (claude -p) on the developer's machine, under the subscription already in use. No extra cost or login locally; not usable in CI without an API key.
2. The Mistral API, which Tyto already uses. A key already exists, but each run costs money and CI would need the key as a secret.
3. A local model through Ollama. Free and offline, but weaker judgement on rules this subtle, and slow on a laptop.

Option 1 fits best: run the judge by hand or before a release, never in every build, and let the deterministic report run in CI alone.

## Not researched

Existing LLM code-review tools were not surveyed. Most are hosted pull-request bots, which the constraints rule out; a judge driven by this repo's own skill is a small script either way.
