---
created: 2026-12-05
updated: 2026-12-05
---

# Unit Tests: Eval Suite

The offline tests the design adds. All run in `bun run test`, cost nothing and need no key; only suite.eval.ts calls the model.

- [2-metadata.md](2-metadata.md) - tags and frontmatter parsed from note text, and the Obsidian fixture
- [3-fakes.md](3-fakes.md) - FakeVault, FakeWorkspace and FakeCommandRegistry's new behaviour, and the daily notes settings
- [4-case-and-vault.md](4-case-and-vault.md) - case parsing, each case's settings, the sample vault and FakeApp
- [5-run.md](5-run.md) - scripted answers, retries, the trajectory and one run end to end
- [6-checks-and-report.md](6-checks-and-report.md) - the three then sections, the diff, the tally and the console report
- [7-date-seam.md](7-date-seam.md) - the one production change
- [8-results.md](8-results.md) - the run log and the results folder
- [9-judge.md](9-judge.md) - the judge's prompt, its verdicts, and how they become assertions

Where each lives:

| Tests                                                         | Folder                                                |
| ------------------------------------------------------------- | ----------------------------------------------------- |
| InlineTagScanner, NoteMetadataParser, getAllTags, the fixture | src/testUtils/metadata/tests                          |
| FakeVault, FakeWorkspace, FakeCommandRegistry                 | src/testUtils/tests                                   |
| TagReader over parsed notes                                   | src/search/tests                                      |
| Case, run, check and report                                   | a tests folder beside each, under src/testUtils/evals |
| The date seam                                                 | beside each class's existing tests                    |

A run end to end uses a scripted ChatProvider built from aToolTurn and aTextTurn (testUtils), never Mistral.
