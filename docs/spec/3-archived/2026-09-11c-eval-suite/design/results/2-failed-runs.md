---
created: 2026-12-05
updated: 2026-12-05
---

# Design: What A Failed Run Leaves Behind

## Goal

A red case says what went wrong in one line, lists each assertion it broke as expected against actual, and leaves the failed run's session log to open, so a failure is investigated from the results rather than by rerunning it (FR13, FR14).

## Behaviour Change

| Concern               | Before this design                  | New                                                                 |
| --------------------- | ----------------------------------- | ------------------------------------------------------------------- |
| What a check answers  | Reasons it failed, as strings       | Every assertion it checked: section, assertion, expected, actual    |
| A failing case's gist | None                                | An issue line: the assertion most failed runs broke, and how many   |
| A failed run's record | Calls and patch in the console text | A run log and the session transcript, written to the results folder |
| The results           | One JSON file of tallies            | A folder: results.json with each failed run's assertions, plus logs |

## The Results Folder

One folder per suite run, under the gitignored evals/results and uploaded whole by the workflow:

```text
evals/results/2026-12-05T16-00-12Z-54280c0-dirty-mistral-medium-latest/
  report.html
  results.json
  questions-about-my-notes/mornington-walk/run-3.md
  questions-about-my-notes/mornington-walk/run-3-transcript.md
```

Every run leaves a log and a transcript, written as the run ends, so a pass can be checked for the route it took. results.json and report.html are rewritten after every case, so a suite stopped part way still leaves everything it reached.

report.html is the folder's front page, built by ReportPage (Evals, new) from the same tallies as results.json. It lists the cases needing a look at the top, linked, then every case by group with its verdict, pass count and issue on one line. A case opens to the sections its run log has, under the same headings: test intent, rationale, given and when, then each run's assertions, vault diff and links to its log and transcript. GivenHtml (Evals, new) renders the Given section from GivenSection's lines, so the two never differ. Failed cases and runs start open; passed ones start closed. It is one self-contained file, so it opens from disk with no server.

## The Summary, By Group

Once every case has finished, the console prints one block per group, in EVAL_GROUP_ORDER, the order the seed cases list them, each case on one line with its verdict, pass rate and issue:

```text
Questions about my notes            3 of 4 passed
  pass  reflections-summary   5/5
  fail  mornington-walk       2/5  conversation.answer.contains broke in 3 of 5 runs: ...
Working with lists                  2 of 2 passed
```

A group's title is its folder name in sentence case. Failing cases' FailureReport text follows the summary.

## The Issue Line

CaseTally names the assertion that most failed runs broke, so a red case reads as one sentence in the console and in results.json:

```text
conversation.answer.contains broke in 3 of 5 runs: expected Saltmarsh Point, got You walked the Kestrel Ridge loop
```

Errored runs give their own line, `2 of 5 runs errored: API responded 429`, since a provider failure is not the model's (FR15). An unscripted question counts as a broken assertion in the given section: expected a scripted answer, got the question the model asked.

## The Run Log

run-3.md reads on its own, without the case file: the case as written, then what the run did against it.

```markdown
# Questions about my notes: mornington-walk, run 3 of 5: failed

Commit 54280c0, with uncommitted changes. Model mistral-medium-latest.

## Test intent

Last week's Mornington walk is found in Week-46, not the earlier one in Week-44

## Rationale

- Saltmarsh Point is in the Week-46 Saturday note only; the Kestrel Ridge walk in Week-44 is also in Mornington and is the decoy.
- ...

## Given

- Today: Thursday 2026-11-19
- Target: 1 - Journal/Weekly/Week-47/11-19-Thu.md
- Open mode: confirm

## When

> Which walk did I do in Mornington last week

## Then

| Pass | Section      | Assertion       | Expected        | Actual                            |
| ---- | ------------ | --------------- | --------------- | --------------------------------- |
| no   | conversation | answer.contains | Saltmarsh Point | You walked the Kestrel Ridge loop |
| yes  | conversation | ending          | answered        | answered                          |

## Vault diff

The run changed nothing.

## Transcript

[run-3-transcript.md](run-3-transcript.md)
```

Given lists only what the case sets beyond the date, target and open mode: each declared command, the scripted answers in order, and the editor text and overlay notes in fences. Failed assertions sort first, so Then leads with what broke. An errored run gives its reason in place of the table: a provider failure or the time limit.

## The Session Transcript

run-3-transcript.md is the plugin's own transcript, built by Transcript (Session) exactly as the panel's copy button builds it, its Plugin row reading `0.5.6, eval at 54280c0`: settings, each turn step with its tool calls and results, and the prompt parts and loaded skills in the appendix. A failed run therefore reads like a user's bug report, and anything learnt reading one applies to the other.

The two halves of a transcript come from different places:

- Recorded steps, chat history and prompt parts come from the run's own TranscriptRepository and SessionRepository, the same instances the engine wrote to, so that half is the shipped code's.
- The panel entries come from PanelRecorder (Evals, new), which takes the progress callbacks the panel would and appends the entries it would show: the utterance, the progress lines, the answer, and each scripted choice or question.

## Never Committed, Never Holding The Key

The transcript copies note text, which in this suite is invented sample vault text, never a real note. The folder stays gitignored all the same, under the repo rule that no transcript is committed. TranscriptMetadata (Session) prints the model, search, open mode, skills and commands and never the key, and results.json serialises no settings object (NFR2). A unit test builds a run with a known key and requires it absent from every file the folder holds.

## Which Code And Which Model

Every result names the commit it ran and the model it asked, since a red run means nothing until both are known. The file results.json, its run block and how each fact is read are in [3-results-json.md](3-results-json.md); signatures are in [4-interfaces.md](4-interfaces.md).
