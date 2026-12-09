---
created: 2026-12-09
updated: 2026-12-09
---

# Refusing A Missing Argument: Spec

A tool call missing a required argument is refused and told which one, rather than run with the word "undefined" in its place.

- [0-prompt.md](0-prompt.md) - handover to the session that builds it
- [0-prompt-design.md](0-prompt-design.md) - handover to the design session, spent: the design is written
- [2-requirements.md](2-requirements.md) - the eval run that searched for "undefined", what changes, and the scenarios
- [3-decisions.md](3-decisions.md) - D1 to D3 resolved, and the assumptions behind the requirements and the design
- [4-acceptance-criteria.md](4-acceptance-criteria.md) - one check against the real model
- [5-design-refusing-a-missing-argument.md](5-design-refusing-a-missing-argument.md) - the behaviour change, the sequence, and why the check sits in ToolDispatcher
- [5-design-interfaces.md](5-design-interfaces.md) - the reason text and the signatures the change adds
- [6-unit-tests.md](6-unit-tests.md) - the checker, the dispatcher through a whole turn, and parseArgs
- [7-tasks.md](7-tasks.md) - the three commits in build order
- [8-self-review.md](8-self-review.md) - findings from the build's self-review, and the changes the build made to the test plan
- [9-test-coverage.md](9-test-coverage.md) - each new branch and the test that reaches it
