# Investigating A Failure

Start from the results folder, then the run log, then the transcript. Decide whose fault the failure is before changing anything.

## Where To Look

A run of several cases, or one with --report, writes evals/results/<time>-<commit>[-dirty]-<model>/. The folder is gitignored and is never committed: a transcript is a verbatim copy of notes.

- report.html: open it in a browser. Every case at a glance, grouped, with the failed ones linked at the top and open. Each case shows its test intent, rationale, given and when, as its run log does, then each run with its assertions, vault diff and links to its log and transcript. Rewritten after every case, like results.json.
- results.json: each case's verdict, pass rate and issue line, and each failed run's broken assertions. It is rewritten after every case, and finishedAt stays null until the last one finishes, so a suite stopped part way still has every case that finished.
- <group>/<case>/run-N.md: one run, passed or not, written as it ends. It holds the test intent, the rationale, the given, the utterance, a Pass table of every assertion with the broken ones first, and the vault diff.
- <group>/<case>/run-N-transcript.md: the plugin's own transcript, the same as the panel's copy button gives, with every turn step's request, response and tool results, and the full prompt in the appendix.

## Whose Fault Is It

| Finding in the transcript                                      | Fault      | What to change                                  |
| -------------------------------------------------------------- | ---------- | ----------------------------------------------- |
| The model reached the right result by a route the case forbids | The case   | Drop the route assertion, check the result      |
| A decoy or the answer is not where the rationale says          | The case   | Fix the vault note or the rationale             |
| The harness let a wrong reply through, or refused a fair call  | The plugin | src/engine, with a spec                         |
| The prompt or a tool description led the model astray          | The plugin | src/model/prompt or tool-schemas, retested live |
| The model ignored clear instructions and a correction          | The model  | Nothing, unless it recurs across runs           |
| The run errored: timeout, 429 after retries, account failure   | Provider   | Rerun; errored runs leave the pass rate         |

One failed run out of five is noise at a 0.8 threshold. Rerun the case at its full run count before concluding anything.

## Failures Seen So Far

- A tool call written as text, such as grep_notes{"pattern": "x"}. The harness sends such a reply back once per turn; a second one ended the turn as the reply. The prompt now says every call goes through the tool-calling interface.
- A tool declaring applicable_skills for a skill not yet loaded is refused, and the refusal tells the model to call load_skill first. It costs a step, not the run.
- An answer written as a plain reply after a search found notes. The harness sends it back once to answer through answer_from_search; a second plain reply ends the turn as replied, which an ending: answered case fails.

## Rerunning

```bash
EVAL_CASE=<id> EVAL_RUNS=5 bun run evals --report
```

A prompt change is tested this way before and after: the unit suite cannot catch a change in the model's judgement.
