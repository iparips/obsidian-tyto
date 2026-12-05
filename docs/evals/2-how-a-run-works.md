# How A Run Works

A run is one utterance, sent through the shipped engine to the real model, over a fresh copy of the sample vault. Everything from the engine inward is the plugin's own code; only Obsidian and the user are faked.

## One Run, Start To End

1. CaseFiles (Evals) loads every YAML file under evals/cases, and CaseSelection (Evals) narrows them by EVAL_CASE and EVAL_RUNS.
2. TurnDriver (Evals) builds a FakeApp over the sample vault, applies the case's given (target, editor text, overlay notes, commands), and opens the target.
3. It builds the engine through EngineFactory (Wiring), the same wiring the plugin uses, with the clock pinned to the case's today.
4. It sends the utterance to EditEngine.processUtterance (Engine). Every model call goes to Mistral through the provider wrappers below.
5. A question the model asks the user, through choose_note or ask_user, is answered from the case's given.answers by ScriptedAnswerer (Evals). An ask with no scripted answer left fails the run.
6. When the turn ends, the driver records the tool calls, the notes before and after, and the plugin's transcript, built as the panel's copy button builds it.
7. CaseChecker (Evals) checks the record against the case's then and returns passed, failed or errored.

A case runs its runs one after another and passes when its pass rate reaches the threshold, 0.8 by default over 5 runs. Up to four cases run at once.

## What Is Real And What Is Faked

| Part                          | In a run                                                                |
| ----------------------------- | ----------------------------------------------------------------------- |
| Engine, tools, prompt, skills | The shipped code, built through EngineFactory                           |
| Model                         | Real Mistral API, EVAL_MODEL, pinned apart from the settings default    |
| Model override                | The EVAL_MODEL environment variable, for one run                        |
| Reasoning effort              | Pinned to low beside the model; EVAL_REASONING overrides it for one run |
| Vault, workspace, editors     | FakeVault and FakeWorkspace from src/testUtils, loaded from evals/vault |
| Tags and frontmatter          | Parsed from note text the way Obsidian's metadata cache reads them      |
| Daily notes command           | Registered from evals/vault/.obsidian/daily-notes.json                  |
| The user                      | ScriptedAnswerer, from the case's given.answers                         |
| Today                         | The case's given.today at 09:00, through the nowFn EngineFactory takes  |

## Models The Suite Runs Against

All are ids on the Mistral API, so each goes through MistralProvider (Model) unchanged. A model other than the pinned one runs with EVAL_MODEL set to its id, and an effort other than low with EVAL_REASONING.

| Id                       | Model                    | Role                                                                      |
| ------------------------ | ------------------------ | ------------------------------------------------------------------------- |
| deepseek-v4-1-flash-1017 | DeepSeek V4.1 Flash 1017 | Pinned in eval-config.ts at low effort, and the plugin's settings default |
| mistral-medium-latest    | Mistral Medium 3.5       | Candidate                                                                 |
| zai-glm-5-3-flash        | GLM 5.3 Flash            | Candidate                                                                 |
| zai-glm-5-3              | GLM 5.3                  | Candidate                                                                 |
| zai-glm-5-4              | GLM 5.4                  | Candidate                                                                 |
| mistral-large-4          | Mistral Large 4          | Candidate                                                                 |

### How They Compare

Figures as of December 2026, fastest first answer first. The effort is the value to send as EVAL_REASONING; default sends none.

| Model                    | Reasoning effort | First answer token | Output tok/s             | AA Index v5 | AutomationBench | Price in / out (USD per M tokens) | Cost per AA task |
| ------------------------ | ---------------- | ------------------ | ------------------------ | ----------- | --------------- | --------------------------------- | ---------------- |
| DeepSeek V4.1 Flash 1017 | none             | 0.92 s             | 162                      | 19          | 48.8%           | $0.30 / $1.20                     | $0.43            |
| GLM 5.3                  | low              | 6.6 s              | 75                       | 23          | 52.0%           | $1.40 / $4.40                     | $1.57            |
| DeepSeek V4.1 Flash 1017 | high             | 20 s               | 172                      | 29          | 68.5%           | $0.30 / $1.20                     | $0.46            |
| Mistral Medium 3.5       | default          | 25 to 28 s         | 125 to 131               | 5           | n/a             | $1.50 / $7.50                     | $1.04            |
| Mistral Large 4          | medium           | 28 to 31 s         | 80 to 88                 | 23          | 52.8%           | $0.70 / $2.10                     | $1.41            |
| GLM 5.4                  | max              | 30 s               | 83 to 87                 | 42          | n/a             | $1.40 / $4.40                     | $5.08            |
| GLM 5.3 Flash            | max              | 95 to 99 s         | 53 (about 98 on Mistral) | 28          | 60.4%           | $0.15 / $0.50                     | $0.58            |

Mistral Small 4 is left out: the suite's failures on Medium 3.5 are ones a smaller model of the same family would only repeat.

## Around The Model

The suite wraps MistralProvider (Model) twice, outermost first:

- AccountFailureBreaker (Evals) stops calling Mistral after three 401, 402 or 403 failures in a row, so spent credit ends the suite with one message rather than a column of errors.
- RetryingChatProvider (Evals) retries a 429 or 5xx after 2, 4 and 8 seconds, since four cases at once meet the rate limit.

A run past five minutes is cancelled through EditEngine.cancelTurn (Engine) and counted as errored. An errored run leaves the pass rate's denominator: it is the provider's failure, not the model's.

## Where It Lives

| Folder in src/testUtils/evals | Holds                                                                  |
| ----------------------------- | ---------------------------------------------------------------------- |
| case                          | The case format and its parser                                         |
| vault                         | Loading evals/vault and its daily notes settings                       |
| run                           | FakeApp, TurnDriver, the scripted user, the panel recorder, CaseRunner |
| provider                      | The retry and account-failure wrappers                                 |
| check                         | One check per then section, and the vault diff                         |
| report                        | The tally, the issue line, the console summary                         |
| results                       | The results folder, the run log and results.json                       |
| page                          | report.html, the page to browse a suite run by                         |

suite.eval.ts declares one Vitest test per case. bun run test never picks it up, since it matches only .test.ts files.
