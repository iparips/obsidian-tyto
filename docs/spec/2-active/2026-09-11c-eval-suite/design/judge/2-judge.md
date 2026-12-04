---
created: 2026-12-05
updated: 2026-12-05
---

# Design: Judging What The Model Wrote

## Goal

Check what substring assertions cannot: that a summary is faithful to the notes it read, that an answer states nothing false beside the fact it was asked for. A second Mistral model answers yes-or-no questions the case writes, and each answer becomes an assertion like any other (FR21, D10).

## Behaviour Change

| Concern              | Before this design       | New                                                         |
| -------------------- | ------------------------ | ----------------------------------------------------------- |
| Faithfulness of text | Unchecked                | Judge questions on a note or an answer, answered yes or no  |
| Models a run calls   | EVAL_MODEL               | EVAL_MODEL for the turn, EVAL_JUDGE_MODEL for the questions |
| What a run records   | Calls, notes, transcript | Also each judged question with its verdict and reason       |
| A case with no judge | -                        | Unchanged: no judge call, no extra cost                     |

## Writing A Judge Question

A judge list sits on the thing it judges, under then.vault.note or then.conversation.answer:

```yaml
then:
  conversation:
    answer:
      judge:
        - Does the answer cover the reflection of each day of Week-46 that has one?
        - Does the answer state nothing the Week-46 reflections do not say?
```

- Each question is answered yes or no, and yes always means the check held. The parser does not police wording; a question written so that no means success reads backwards in every report.
- A question names something checkable from what the judge is shown. "Is the summary good?" is not a question; "Does it name the walk in the Dandenongs?" is.
- Judge questions add to the deterministic checks, never replace them: routing, placement and restraint stay substring and trajectory checks.

## What The Judge Sees

One judge call per subject per run, every question for that subject in it. The call carries:

1. The utterance, so the judge knows what was asked for.
2. The text judged: the note after the run, or the answer_from_search text.
3. For a note, its text before the run, so the judge can tell what the turn added.
4. Every tool result the model read during the run, as the evidence a faithful answer draws on.
5. The questions, numbered.

The judge answers through one tool, record_verdicts, taking a verdict, yes or no, and a one-sentence reason per question. A reply that skips the tool, or leaves a question out, is a judge failure.

## Which Model Judges

EVAL_JUDGE_MODEL, pinned in eval-config.ts beside EVAL_MODEL: `mistral-large-latest`. It goes through the plugin's own MistralProvider (Model) with the same MISTRAL_API_KEY, wrapped in RetryingChatProvider (Evals), so the suite adds no client, no dependency and no second key.

A larger model than the one under test, because a model grading its own output goes easy on it. The two are still one family, which is the cost of one provider; the yes-or-no questions and the evidence in the call are what keep the judge from rating style. The judge model is recorded in the run block beside the model under test, so a red run says which of the two moved.

## When The Judge Fails

A judge call that fails at the provider, or answers without record_verdicts, leaves the run errored rather than failed: the model under test did nothing wrong (FR15). A turn that itself failed is never judged.

## Results

Each judged question becomes a CheckedAssertion (Evals) in the section it sits under, assertion note.judge or answer.judge, expected `yes: <question>`, actual the verdict and the judge's reason. A broken one reads in the run log and the issue line like any other:

```text
conversation.answer.judge broke in 2 of 5 runs: expected yes: does the answer state nothing the Week-46 reflections do not say, got no: it says the swim was cold, which no reflection records
```

## Cost

One extra call per judged subject per run. Of the eight seed cases, three carry judge questions, so a full run adds about fifteen judge calls to about 240. A judge call carries the run's tool results, so its input is about the size of the turn's last step.

## Calibrating A Judge Question

A judge is only as good as its agreement with a person. When a case gains a judge question, its first ten runs' verdicts are read by hand against the transcripts, and a question the person and the judge disagree on is rewritten before the case's threshold is set. This is the acceptance check in [4-acceptance-criteria.md](../../4-acceptance-criteria.md).

## Out Of Scope

- A judge from another provider. The question format does not depend on Mistral, so a different judge is a provider and a constant, if one is ever wanted.
- Scores, rubrics or partial credit. A verdict is yes or no.
- Judging tool calls. The trajectory is checked deterministically.

Signatures are in [3-interfaces.md](3-interfaces.md).
