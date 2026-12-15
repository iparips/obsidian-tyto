---
created: 2026-12-14
updated: 2026-12-15
---

# Decisions: Eval Harness

Requirements decisions are the parent's, D1 to D17. Each decision here asks whether a finding is reshaped, tested or suppressed with a reason. None blocks the build: one the user leaves unanswered when the build reaches it takes its recommendation, recorded as taken by default. D5-1 to D5-7 are open; D5-8 and D5-9 were taken by default in C2.

All nine still apply with the harness measured as source: the 120-line file limit changed only turn-driver.ts, which RunSession fixes.

- [2-suppressions.md](2-suppressions.md) - D5-1 to D5-7: findings kept and suppressed with an ESLint comment, which lands with sub-spec 6's promotion of the rules, never in this build. The main lint fails a disable comment for a rule it does not run.
- [3-coverage.md](3-coverage.md) - D5-8 and D5-9: coverage gaps in code only the evals reach. Their answer lands in this build's C2, since a v8 ignore comment is no ESLint directive.
