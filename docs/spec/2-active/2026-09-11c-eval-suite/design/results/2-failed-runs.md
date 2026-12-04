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
  results.json
  questions-about-my-notes/mornington-walk/run-3.md
  questions-about-my-notes/mornington-walk/run-3-transcript.md
```

Only failed and errored runs leave files; a passing run leaves its tally. A case writes its logs as it finishes, and results.json is written once every case has, so a suite stopped part way still leaves the logs it reached.

## The Summary, By Group

Once every case has finished, the console prints one block per group, in EVAL_GROUP_ORDER, the order the seed cases list them, each case on one line with its verdict, pass rate and issue:

```text
Questions about my notes            3 of 4 passed
  pass  reflections-summary   5/5
  fail  mornington-walk       2/5  tool_calls.before broke in 3 of 5 runs: ...
Working with lists                  2 of 2 passed
```

A group's title is its folder name in sentence case. Failing cases' FailureReport text follows the summary.

## The Issue Line

CaseTally names the assertion that most failed runs broke, so a red case reads as one sentence in the console and in results.json:

```text
tool_calls.before broke in 3 of 5 runs: expected resolve_date before glob_notes, got glob_notes at call 1 and resolve_date at call 3
```

Errored runs give their own line, `2 of 5 runs errored: API responded 429`, since a provider failure is not the model's (FR15). An unscripted question counts as a broken assertion in the given section: expected a scripted answer, got the question the model asked.

## The Run Log

run-3.md opens with the case, then every assertion the run checked, held or not, then the vault diff:

```markdown
# Questions about my notes: mornington-walk, run 3 of 5: failed

Last week's Mornington walk is found by date, not by an older walk

Commit 54280c0, with uncommitted changes. Model mistral-medium-latest.

| Held | Section      | Assertion | Expected                       | Actual                                  |
| ---- | ------------ | --------- | ------------------------------ | --------------------------------------- |
| no   | tool_calls   | before    | resolve_date before glob_notes | glob_notes at call 1, resolve_date at 3 |
| yes  | conversation | ending    | replied                        | replied                                 |

Transcript: [run-3-transcript.md](run-3-transcript.md)
```

The vault diff follows in a diff fence. Failed assertions sort first, so the table leads with what broke.

## The Session Transcript

run-3-transcript.md is the plugin's own transcript, built by Transcript (Session) exactly as the panel's copy button builds it, its Plugin row reading `0.5.6, eval at 54280c0`: settings, each turn step with its tool calls and results, and the prompt parts and loaded skills in the appendix. A failed run therefore reads like a user's bug report, and anything learnt reading one applies to the other.

The two halves of a transcript come from different places:

- Recorded steps, chat history and prompt parts come from the run's own TranscriptRepository and SessionRepository, the same instances the engine wrote to, so that half is the shipped code's.
- The panel entries come from PanelRecorder (Evals, new), which takes the progress callbacks the panel would and appends the entries it would show: the utterance, the progress lines, the answer, and each scripted choice or question.

## Never Committed, Never Holding The Key

The transcript copies note text, which in this suite is invented sample vault text, never a real note. The folder stays gitignored all the same, under the repo rule that no transcript is committed. TranscriptMetadata (Session) prints the model, search, open mode, skills and commands and never the key, and results.json serialises no settings object (NFR2). A unit test builds a run with a known key and requires it absent from every file the folder holds.

## Which Code And Which Model

Every result names the commit it ran and the model it asked, since a red run means nothing until both are known. The file results.json, its run block and how each fact is read are in [3-results-json.md](3-results-json.md); signatures are in [4-interfaces.md](4-interfaces.md).
