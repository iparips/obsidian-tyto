---
created: 2026-12-10
updated: 2026-12-10
---

# Judging A Span By Its Tags: Design Decisions

No design decision is open. The design chose three things a reader might expect to find here, each with its reason beside it:

- paths replaces path on read_note: [../design/2-read-note.md](../design/2-read-note.md), The Schema
- a reordered or overlapping paths list runs rather than being refused: [../design/2-read-note.md](../design/2-read-note.md), Repeats And Overlaps
- the eval case runs on 2026-11-08 so last month holds under 30 notes: [../design/6-eval-case.md](../design/6-eval-case.md)

## Assumptions

- The model sends a judgement question's reads as one read_note call with paths. The schema and the prompt both ask for it. If it still sends one call per note, the budget is spent as it is today, no worse, and the prompt's reading rule needs a firmer wording.
- The model seldom resends a paths list overlapping one it already read. The repeated-lookup key is the arguments as sent, so an overlap runs and rereads. If run logs show overlaps eating context, the key sorts and dedupes read_note's paths.
- The model can count the span's notes neither grep returned, from the span line and the rows of both results. If its counts are wrong in the run logs, the grep result gains a line naming the notes it did not return, and the unread-count rule reads that instead.
