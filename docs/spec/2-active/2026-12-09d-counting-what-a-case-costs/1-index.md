---
created: 2026-12-09
updated: 2026-12-09
---

# Counting What A Case Costs: Spec

Each case in an eval run reports what it spent: tokens sent and received, calls made, model time, and the refusals it met. It is the baseline the search-by-date and history work is judged against.

- [0-prompt-design.md](0-prompt-design.md) - handover to the session that designs it
- [2-requirements.md](2-requirements.md) - why a pass rate hides the cost, what each case reports, and the scenarios
- [3-decisions.md](3-decisions.md) - D1 to D4 resolved, and the assumptions about what a run already records
- [4-acceptance-criteria.md](4-acceptance-criteria.md) - checks on a real suite run
