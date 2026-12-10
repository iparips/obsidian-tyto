---
created: 2026-12-10
updated: 2026-12-10
---

# Sizing A Task To The Budget: Spec

| Stage        | Reviewed   | Findings               |
| ------------ | ---------- | ---------------------- |
| Requirements | 2026-12-10 | 7: 6 fixed, 1 rejected |
| Design       | 2026-12-10 | 6: 6 fixed             |
| Build        | 2026-12-10 | 1: 1 fixed             |

The model sizes each task against its turn budget. When a task will not fit, it says so and names the budget it needs, either before it starts or once the budget runs low. A turn that runs out ends on the model's own summary.

- [0-prompt-design.md](0-prompt-design.md) - the block that handed the design stage to a fresh session; spent
- [2-requirements.md](2-requirements.md) - why a turn that runs out tells the user too little, and what changes
- [decisions/1-index.md](decisions/1-index.md) - D1 to D5 from the user and D6 to D10 from design, all resolved, and the assumptions
- [4-acceptance-criteria.md](4-acceptance-criteria.md) - checks against a real model and vault
- [design/1-index.md](design/1-index.md) - the design: the prompt text, the exhaustion step, interfaces, the eval case and the docs
- [unit-tests/1-index.md](unit-tests/1-index.md) - the unit-test plan, method by method
- [7-tasks.md](7-tasks.md) - build order, out of scope and the sites the design touches
- [8-test-coverage.md](8-test-coverage.md) - the build's test coverage, method by method
- [9-reviews.md](9-reviews.md) - what each stage review found, and what became of each finding
