---
created: 2026-12-09
updated: 2026-12-09
---

# Unit Tests: The Prompt And The Eval Vault

## The Prompt

In src/model/prompt/tests/system-prompt.test.ts, and the schema case in harness-tools-grep-span.test.ts.

```text
search on
  tells the model to search a span with one grep_notes call with from and to
  tells it to send no path_pattern for the folders of a span
  keeps the week-folder listing only for a vault that dates no notes
  keeps "their names are the vault format" without a date in the rule
  sends a question no word stands for to a paths_only grep over the span
search off
  matches release-3-prompt.txt byte for byte
grep_notes schema
  declares from and to as strings, neither required
```

## The Eval Vault

In src/testUtils/evals/vault/tests/sample-vault.test.ts and src/testUtils/evals/run/tests/fake-app.test.ts.

```text
SampleVault
  keeps daily-notes.json and core-plugins.json as config files
  keeps both out of the notes and out of the modified.yaml check
FakeApp.forCase
  serves each config file through vault.adapter under vault.configDir
```
