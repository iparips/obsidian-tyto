---
created: 2026-12-09
updated: 2026-12-09
---

# Unit Tests: Refusal Kinds And Counts

Tests sit in src/testUtils/evals/spend/tests/, one file per class, built from aRecordedCall.

## RefusalKinds

### getKindOf

```text
skills prefixes -> skills; unchosen phrase -> noteNotChosen; repeat prefix -> repeatedLookup
anchor prefix with not found or multiple places -> anchor; anything else -> other
```

Each skills case builds its reason from the real SkillDeclarationNotSatisfied (Engine) factory, so a reworded skills refusal fails here. The other three pin the literal their engine test pins, and name that test in a comment.

```text
a skills refusal
  for a missing applicable_skills: skills
  for a skill the vault does not define: skills
  for a skill not loaded this session: skills
an open of a note the user did not choose: noteNotChosen
a repeated lookup: repeatedLookup
an anchor
  not found: anchor
  matching several places: anchor
anything else
  an unknown tool name: other
  a command that opened nothing: other
  an edit refused for invalid arguments: other
```

### describe

```text
one label per kind, as the pages print it
```

```text
names each of the five kinds in words: skills, note not chosen, repeated lookup, anchor, other
```

## RefusalCounts

### of, sum, getCount and getTotal

```text
of: count marked calls by getKindOf(result); unmarked calls are not sorted
sum: add each kind across the counts
```

```text
calls with two skills refusals and one plain result whose text reads like a refusal
  counts two skills and nothing else
no marked calls
  totals zero
summing two runs' counts
  adds each kind
```

