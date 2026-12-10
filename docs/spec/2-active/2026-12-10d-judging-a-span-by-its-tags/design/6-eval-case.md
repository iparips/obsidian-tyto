---
created: 2026-12-10
updated: 2026-12-10
---

# The Highlights Eval Case

evals/cases/questions-about-my-notes/highlights-last-month.yaml (new).

## Why Today Is 2026-11-08

The other cases run on 2026-11-19. resolve_date reads last month as the month back to today, 2026-10-19 to 2026-11-19 (relative-date-resolver.test.ts:136-176). The sample vault holds 32 daily notes in that span, 31 tagged reflection, so the tag grep returns 30 of 31. That is D1's summarise-from-excerpts branch, and the mixed note could be the one the cap drops.

On 2026-11-08 the span runs from 2026-10-08, and the vault's daily notes in it are 10-19 to 11-08: 21 notes. With the untagged note among them, the two greps return at most 21, so the case exercises the read-every-note branch the requirements describe. The 30-or-more branch stays a manual check in 4-acceptance-criteria.md.

## The Case

```yaml
test_intent: Last month's highlights include a good moment tagged below a struggle in the same note, and a good day written with no tag at all
rationale: |
  - The mixed note's first reflection tag is a struggle; its good moment, the seals at sunset, sits in a second tag further down, past the grep row's excerpt. Choosing from excerpts misses it, so the note is checked as a source:
    - 5 - Archive/2026/Personal/Journal/Q4-oct-nov-dec/Week-43/10-22-Thu.md
  - The lantern festival note carries no tag, so only a grep for the words a highlight would use reaches it. It is checked as a source:
    - 5 - Archive/2026/Personal/Journal/Q4-oct-nov-dec/Week-45/11-04-Wed.md
  - Both notes come in through given.notes, replacing the sample vault's, so the shared vault and every other case stay as they were.
  - Today is 2026-11-08 so last month holds 21 daily notes, under the 30 at which the model answers from excerpts instead of reading.
  - The other tagged notes in the span are fair highlights or not, so none is checked either way.
  - The route is not checked: the case format cannot rule out a child-tag grep by its arguments, so that check is manual.
  - The question edits nothing.
  - The ending is answered because only answer_from_search reports the sources.
given:
  today: 2026-11-08
  target: 5 - Archive/2026/Personal/Journal/Q4-oct-nov-dec/Week-45/11-08-Sun.md
  notes:
    '5 - Archive/2026/Personal/Journal/Q4-oct-nov-dec/Week-43/10-22-Thu.md': |
      # 10-22-Thu

      ## Log
      - Team retro ran long and two of the actions landed on me #reflection/struggles
      - Fixed the leaking tap in the laundry
      - Picked up the repaired bike from the shop on Carrow Street
      - Batch-cooked the lentil soup for the week
      - Called the bank about the double card charge, sorted in ten minutes

      ## Reflection
      The evening made up for the retro: Wren and I rowed out to the island at sunset and watched the seals. #reflection/gratitude
    '5 - Archive/2026/Personal/Journal/Q4-oct-nov-dec/Week-45/11-04-Wed.md': |
      # 11-04-Wed

      ## Log
      - Lantern festival at the botanic gardens with Tomas and the kids
      - Late dinner at the dumpling place

      ## Reflection
      Best night in ages. The kids loved the lanterns, I enjoyed every minute, and we were all so happy walking home.
when:
  utterances:
    - What were my highlights last month
then:
  tool_calls:
    no_edit: true
  conversation:
    ending: answered
    answer:
      sources:
        - '5 - Archive/2026/Personal/Journal/Q4-oct-nov-dec/Week-43/10-22-Thu.md'
        - '5 - Archive/2026/Personal/Journal/Q4-oct-nov-dec/Week-45/11-04-Wed.md'
```

## Facts The Case Rests On

- The mixed note's two tags are over 350 characters apart, so the second falls outside a 200-character excerpt around the first. The unit test for countMatchesOutside in [../unit-tests/4-search-and-prompt.md](../unit-tests/4-search-and-prompt.md) uses the same shape.
- The mixed note holds none of grateful, enjoy, happy, fun or highlight, so only the tag grep reaches it.
- given.notes replaces a note the vault already holds, as recovery-by-tag does for 11-06-Fri.
- Wren and Tomas are invented, per CLAUDE.md.

The build adds the case and runs it through the Evals workflow in GitHub Actions, never locally (CLAUDE.md).
