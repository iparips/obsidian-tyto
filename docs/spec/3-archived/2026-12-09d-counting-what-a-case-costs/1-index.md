---
created: 2026-12-09
updated: 2026-12-09
---

# Counting What A Case Costs: Spec

Each case in an eval run reports what it spent: tokens sent and received, calls made, model time, and the refusals it met. It is the baseline the search-by-date and history work is judged against.

- [0-prompt.md](0-prompt.md) - handover to the session that builds it
- [0-prompt-design.md](0-prompt-design.md) - spent: the handover that started the design
- [2-requirements.md](2-requirements.md) - why a pass rate hides the cost, what each case reports, and the scenarios
- [3-decisions.md](3-decisions.md) - D1 to D4 resolved, and the assumptions about what a run already records
- [4-acceptance-criteria.md](4-acceptance-criteria.md) - checks on a real suite run
- [5-design-counting-what-a-case-costs.md](5-design-counting-what-a-case-costs.md) - the design: how the mark travels, where spend is computed, build order
- [5-design-interfaces.md](5-design-interfaces.md) - signatures for the mark and the refusal counts
- [5-design-spend.md](5-design-spend.md) - signatures for the run and case figures and the price table
- [5-design-reports.md](5-design-reports.md) - the page and JSON builders, and what each file now says
- [5-design-docs.md](5-design-docs.md) - the developer docs the change makes stale, with their new text
- [unit-tests/1-index.md](unit-tests/1-index.md) - the unit-test plan
- [6-self-review.md](6-self-review.md) - findings from the self-review of the build
- [7-test-coverage.md](7-test-coverage.md) - what the tests reach, by method, and the gaps
