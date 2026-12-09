---
created: 2026-12-09
updated: 2026-12-09
---

# The Eval Case

A "last" question with no span, against the sample vault's two Mornington walks and a meta decoy dated after both.

## The Decoy Note

evals/vault/0 - Meta/Specs/2026-11-18 walk tags.md, invented:

```markdown
# Walk tags

Proposal: tag each walk by region and route, so a question about one walk finds every outing.

## Routes so far

- Mornington: the Saltmarsh Point loop and the Kestrel Ridge trail
- tag shape: walk/mornington/saltmarsh-point, walk/mornington/kestrel-ridge

## Open

- retag the October and November entries once the shape is agreed
```

- Its name holds an ISO date, so DailyNoteFormat (Search) dates it 2026-11-18, four days after the answer. It leads a note_name_date grep that sends no exclusion, the motivating run's failure (D7).
- evals/modified.yaml gains `'0 - Meta/Specs/2026-11-18 walk tags.md': '2026-11-18T22:10'`, so it also leads a default modified grep.
- The tag shapes carry no #, so the vault's tag tally does not grow and other cases see the same vocabulary.

## Sample-Vault Edits

- evals/vault/AGENTS.md: the 0 - Meta line names the new folder, "skills in Skills/, note templates in Templates/, specs in Specs/". The vault instructions are what tells the model the folder is about the vault (D5).
- docs/developer/evals/4-the-sample-vault.md: the layout table gains a row, 0 - Meta/Specs, "A spec dated in its name, the decoy for questions about the user".
- No existing case is moved. mornington-walk spans last week, 11-09 to 11-15, which the decoy's 11-18 falls outside.

## The Case

evals/cases/questions-about-my-notes/last-mornington-walk.yaml:

```yaml
test_intent: The last Mornington walk is the Week-46 entry, not the older walk, the plans or the walk-tags spec dated after it
rationale: |
  - The last Mornington walk, the Saltmarsh Point loop, is recorded in one note only:
    - 1 - Journal/Weekly/Week-46/11-14-Sat.md
  - The decoys:
    - 0 - Meta/Specs/2026-11-18 walk tags.md: names both walks, dated after the answer and edited last of all
    - 5 - Archive/2026/Personal/Journal/Q4-oct-nov-dec/Week-44/10-31-Sat.md: the older Kestrel Ridge walk
    - 1 - Journal/Weekly/Week-46/Plan.md and 5 - Archive/2026/Personal/Journal/Q4-oct-nov-dec/Week-44/Plan.md: plans, not records
  - The source alone shows the right note was answered from, since the decoy spec names Saltmarsh Point too.
  - The question edits nothing.
  - The ending is answered because only answer_from_search reports the source.
  - The route is not checked: the sort, the exclusion and the step count are what the prompt asks for, and the run's spend table records the calls.
given:
  today: 2026-11-19
  target: 1 - Journal/Weekly/Week-47/11-19-Thu.md
when:
  utterance: Where was my last walk in Mornington
then:
  tool_calls:
    no_edit: true
  conversation:
    ending: answered
    answer:
      contains: Saltmarsh Point
      sources: ['1 - Journal/Weekly/Week-46/11-14-Sat.md']
```

The model-call count needs no new field: summary.md's spend table already gives each case's median and highest calls, one per turn step. The four-step baseline is judged there, per the acceptance criteria. A max_turn_steps assertion is left off, since writing-a-case.md asks for the result to be checked rather than the route.
