# How A Run Works

A run is one utterance, or several in one session, sent through the shipped engine to the real model, over a fresh copy of the sample vault. Everything from the engine inward is the plugin's own code; only Obsidian and the user are faked.

## One Run, Start To End

1. CaseFiles (Evals) loads every YAML file under evals/cases, and CaseSelection (Evals) narrows them by EVAL_CASE and EVAL_RUNS.
2. TurnDriver (Evals) builds a FakeApp over the sample vault, applies the case's given (target, editor text, overlay notes, commands), and opens the target.
3. RunSession (Evals) builds the engine through EngineFactory (Wiring), the same wiring the plugin uses, with the clock pinned to the case's today. Every utterance of the case is a turn in that one session.
4. It sends each of the case's utterances to EditEngine.processUtterance (Engine) in turn, in the one session, stopping after a turn that failed or timed out. Every model call goes to Mistral through the provider wrappers below.
5. A question the model asks the user, through choose_note or ask_user, is answered from the case's given.answers by ScriptedAnswerer (Evals). An ask with no scripted answer left fails the run.
6. When each turn ends, the run's session records that turn's tool calls, each marked where the harness refused it, every provider call with its time and usage, the notes before and after, and the plugin's transcript, built as the panel's copy button builds it.
7. CaseChecker (Evals) checks the record against the case's then and returns passed, failed or errored. Checks under turn N read that turn alone; vault checks read the vault after the last.

A case runs its runs one after another and passes when its pass rate reaches the threshold, 0.8 by default over 5 runs. A passing case whose every completed run passed is also counted as passing every run, pass^k, so a case that fails one run in five shows in the totals. Up to four cases run at once.

## What Is Real And What Is Faked

| Part                          | In a run                                                                                                                                      |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Engine, tools, prompt, skills | The shipped code, built through EngineFactory                                                                                                 |
| Model                         | Real Mistral API, EVAL_MODEL, pinned apart from the settings default                                                                          |
| Model override                | The EVAL_MODEL environment variable, for one run                                                                                              |
| Reasoning effort              | Pinned to low beside the model; EVAL_REASONING overrides it for one run                                                                       |
| Vault, workspace, editors     | FakeVault and FakeWorkspace from src/testUtils, loaded from evals/vault                                                                       |
| Tags and frontmatter          | Parsed from note text the way Obsidian's metadata cache reads them                                                                            |
| Daily notes                   | evals/vault/.obsidian: daily-notes.json registers the command, and with core-plugins.json dates the notes, served through FakeVault's adapter |
| The user                      | ScriptedAnswerer, from the case's given.answers                                                                                               |
| Today                         | The case's given.today at 09:00, through the nowFn EngineFactory takes                                                                        |

## Models The Suite Runs Against

The suite pins deepseek-v4-1-flash-1017 at low effort in eval-config.ts, the same model the plugin's settings default to. Any other id on the Mistral API runs with EVAL_MODEL set to it, and an effort other than low with EVAL_REASONING. Each goes through MistralProvider (Model) unchanged.

The candidates tried, their ids and how they compare are in [Choosing a Model](../../user/7-choosing-a-model.md).

## Around The Model

The suite wraps MistralProvider (Model) twice, outermost first:

- AccountFailureBreaker (Evals) stops calling Mistral after three 401, 402 or 403 failures in a row, so spent credit ends the suite with one message rather than a column of errors.
- RetryingChatProvider (Evals) retries a 429 or 5xx after 2, 4 and 8 seconds, since four cases at once meet the rate limit.

A run past five minutes is cancelled through EditEngine.cancelTurn (Engine) and counted as errored. An errored run leaves the pass rate's denominator: it is the provider's failure, not the model's.

## Where It Lives

| Folder in src/testUtils/evals | Holds                                                                              |
| ----------------------------- | ---------------------------------------------------------------------------------- |
| case                          | The case format, loading and selecting case files; parse/ holds the parser         |
| vault                         | Loading evals/vault and its daily notes settings                                   |
| run                           | FakeApp, TurnDriver, RunSession, the scripted user, the panel recorder, CaseRunner |
| provider                      | The retry and account-failure wrappers                                             |
| check                         | One check per then section, and the vault diff                                     |
| report                        | The tally, the totals line, the issue line, the console summary                    |
| spend                         | Each run's and case's tokens, calls, model time, refusals and cost                 |
| suite-run                     | Which commit, model and plugin a suite run tested, and how long it took            |
| results                       | The results folder, the run log, results.json and the console reporter             |
| page                          | report.html, the page to browse a suite run by                                     |

suite.eval.ts declares one Vitest test per case. bun run test never picks it up, since it matches only .test.ts files.
