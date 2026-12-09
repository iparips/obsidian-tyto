---
created: 2026-12-09
updated: 2026-12-09
---

# Searching By Date: Scenarios

## A month is one grep

- Given the sample vault, today 2026-11-19
- When the model greps "challeng|hard|difficult" from 2026-10-19 to 2026-11-19
- Then the notes searched are the daily notes in that span, from both the journal root and the archive
- And no note outside the span is searched

## A named month is one grep

- Given the sample vault, today 2026-11-19
- When the user asks for a summary of the reflections they noted in October this year
- Then resolve_date names 2026-10-01 to 2026-10-31 rather than asking which date was meant
- And the model greps that span once, from 2026-10-01 to 2026-10-31, across the journal root and the archive

## A named month last year is one grep

- Given the sample vault, today 2026-11-19
- When the user asks for a summary of the reflections they noted in October last year
- Then resolve_date names 2025-10-01 to 2025-10-31 rather than asking which date was meant

## An archived note keeps its date

- Given 5 - Archive/2026/Personal/Journal/Q4-oct-nov-dec/Week-44/10-27-Tue.md
- When the harness dates it
- Then it is 2026-10-27

## A note in an older format keeps its date

- Given a vault whose format is now [Week-]WW/MM-DD-ddd, and a note named 2025-03-04.md
- When the harness dates it
- Then it is 2025-03-04

## A note without a date is left out

- Given Plan.md under Week-47
- When the model greps any span
- Then Plan.md is not searched

## A vault without daily notes cannot search by date

- Given a vault with the daily-notes plugin off
- When the model sends a grep with from and to
- Then it is refused with a reason saying this vault has no daily-notes format to date notes by

## resolve_date names the day's note

- Given the sample vault, today 2026-11-19
- When the model resolves "yesterday"
- Then the answer names 2026-11-18 and the note 1 - Journal/Weekly/Week-47/11-18-Wed.md
