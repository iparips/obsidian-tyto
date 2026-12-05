---
created: 2026-12-05
updated: 2026-12-05
---

# Knowing The Turn Budget: Spec

Tells the model its allowance and when it runs low, stops it reading a whole span after a grep has already found the answer, and widens each topic grep with the vault's tags.

- [0-prompt.md](0-prompt.md) - handover to the session that builds it
- [0-prompt-design.md](0-prompt-design.md) - handover to the session that designs it
- [2-requirements.md](2-requirements.md) - why challenges-last-month ran out, what changes in the prompt and the engine, and the scenarios
- [3-decisions.md](3-decisions.md) - D1 the budget sits beside the date as a live count, D2 one grep of the word and its synonyms, then answer, D3 the tags listed before every topic grep, D4 to D6 from the design, and the assumptions
- [4-acceptance-criteria.md](4-acceptance-criteria.md) - the live eval runs and the real-vault check
- [5-design-budget-line.md](5-design-budget-line.md) - how the count travels from IterationCounter to every request, and what the transcript records
- [5-design-interfaces.md](5-design-interfaces.md) - TurnBudget, BudgetMessage and the changed signatures
- [5-design-prompt-text.md](5-design-prompt-text.md) - the exact budget lines, the narrowed grepping rule, the tag step, the miss message and the recovery-by-tag seed case
- [unit-tests/1-index.md](unit-tests/1-index.md) - the unit test plan, by class
- [7-tasks.md](7-tasks.md) - the build order, one commit per group
