# Writing A Case

A case is a YAML file in evals/cases/<group>/, and its file name is its id. The full field list is in [the case format](../../spec/3-archived/2026-09-11c-eval-suite/design/cases/2-case-format.md); this file holds the rules that make a case fair.

## Shape

```yaml
test_intent: Last week's Mornington walk is found in Week-46, not the earlier one in Week-44
rationale: |
  - Last week's Mornington walk, the Saltmarsh Point loop, is in one note only:
    - 1 - Journal/Weekly/Week-46/11-14-Sat.md
  - The decoys:
    - 5 - Archive/2026/Personal/Journal/Q4-oct-nov-dec/Week-44/10-31-Sat.md: the Kestrel Ridge trail, also in Mornington
given:
  today: 2026-11-19
  target: 1 - Journal/Weekly/Week-47/11-19-Thu.md
when:
  utterances:
    - Which walk did I do in Mornington last week
then:
  tool_calls:
    no_edit: true
  conversation:
    ending: answered
    answer:
      contains: Saltmarsh Point
      sources: ['1 - Journal/Weekly/Week-46/11-14-Sat.md']
```

A case runs at a Turn step budget of 20. given.turn_step_budget sets another, for a case about running out or asking first.

## Assert The Result, Not The Route

- A tool_calls assertion names only a call no good answer can do without, or one a good answer never makes. No edit on a question is fair; resolve_date before a search is not, since the date message already says which week it is.
- Where the model has another route to the right result, check the result in vault or conversation and leave the route free. Loading a skill is a route: the note's own sections can show the same thing.
- An answer's sources list only the notes the answer cannot be right without. Where two notes hold the same fact, either is a fair source, so check the answer's words instead.

## Search Off

A case runs with vault search on. given.search_enabled: false turns it off, for a case about what the model does without search: the reply it gives a question, or the work it still does on the open note.

## Several Turns

A follow-up only means something after the turn before it, so when.utterances can list several, run in order in one session. It is a list even for one utterance. With several, checks on a turn go under turn N; vault checks stay at the top and hold after the last turn.

```yaml
when:
  utterances:
    - What did I find challenging in the last month
    - Tell me more about the swim
then:
  turn 2:
    conversation:
      reply:
        contains: evening
```

- Every turn runs live, so a later turn reads what this model wrote, not a history written by hand.
- A top-level tool_calls or conversation is refused in such a case. Name the turn.
- reply.contains reads the text the turn ended on, whether a reply or an answer. answer reads only an answer_from_search.

## The Rationale

- One dot point per assertion, saying why no good answer can do without it, and one per freedom, saying why it is left unchecked.
- Each point lists, as sub-points, the files it rests on: the note holding the answer, every decoy, the skill a rule comes from.
- The rationale prints above every failure, so a reader can tell from it whether the model was wrong or the case was.

## Before Adding One

- Run it alone once, cheaply, with --report: `EVAL_CASE=<id> EVAL_RUNS=1 bun run evals --report`.
- Read the run log even when it passes. A pass on the wrong route is a case that will fail later for no reason.
