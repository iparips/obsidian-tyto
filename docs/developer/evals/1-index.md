# Evals

How the eval suite tests the plugin against a real model, and how to work out why a case failed. The design history is in [the eval suite spec](../../spec/3-archived/2026-09-11c-eval-suite/1-index.md).

- [2-running-the-suite.md](2-running-the-suite.md) - the commands, the GitHub Actions workflow, and where results go
- [3-how-a-run-works.md](3-how-a-run-works.md) - what one run drives, what is real and what is faked, and where each part lives in src/testUtils/evals
- [4-the-sample-vault.md](4-the-sample-vault.md) - the invented vault, why it mirrors the developer's own, and the decoys each question case relies on
- [5-writing-a-case.md](5-writing-a-case.md) - the case file and the rules that keep an assertion fair to the model
- [6-investigating-a-failure.md](6-investigating-a-failure.md) - reading the results folder, telling the model's fault from the case's or the plugin's, and the failures seen so far
