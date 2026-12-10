---
created: 2026-12-10
updated: 2026-12-10
---

# Sizing A Task To The Budget: Reviews

## Requirements Review

2026-12-10. Reviewer's verdict: not ready. Ready after the fixes below and D5.

### Req-1: In Scope contradicts D1 on running low [fixed]

"Suggest near the end" read as stopping at the warning, which D1 rejected, and the running-low text at src/model/prompt/budget-message.ts:7-8 was not said to change.

Fixed: In Scope rewrites the running-low advice per kind of turn, and names where the suggestion may appear.

### Req-2: The exhaustion check may never run out [fixed]

"An edit that needs about ten calls" named no instruction, and ten batched calls cost 6 of a budget of 8 (IterationCounter (Engine), scratch test).

Fixed: a concrete four-note instruction at a budget of 6, with what to do if the model asks first.

### Req-3: Out of Scope leaves four questions open [fixed]

History of the exhaustion summary, the threshold and panel line, other endings, and eval cases were neither in nor out.

Fixed: history became D5, resolved by the user. The threshold, panel line and other endings went to Out of Scope; one eval case went to In Scope.

### Req-4: References miss the request path and the docs [fixed]

ModelService.askModel (Engine) always sends the tool schemas, and ChatProvider.complete (Model) carries no tool choice. The docs to change were not named.

Fixed: both added to References, and the four docs listed in In Scope.

### Req-5: Correction assumption incomplete [fixed]

SearchAnswerVerdict (Engine) also sends back a reply that reads as a written-out tool call (search-answer-verdict.ts:29-30).

Fixed: the assumption states both conditions.

### Req-6: D2 scenario assumes 20 of 20 [fixed]

A batch can overshoot the budget, so the count can read past 20.

Fixed: the scenario says so.

### Req-7: tool_choice none not verified [rejected]

Already an assumption with a stated fallback, and only a live call settles it.

Rejected: the assumption now says the design confirms it live.
