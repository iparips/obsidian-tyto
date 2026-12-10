---
created: 2026-12-10
updated: 2026-12-10
---

# Sizing A Task To The Budget: Spec

| Stage        | Reviewed   | Findings                              |
| ------------ | ---------- | ------------------------------------- |
| Requirements | 2026-12-10 | 7: 6 fixed, 1 rejected                |
| Design       | no         |                                       |
| Build        | no         |                                       |

The model sizes each task against its turn budget. When a task will not fit, it says so and names the budget it needs, either before it starts or once the budget runs low. A turn that runs out ends on the model's own summary.

- [0-prompt-design.md](0-prompt-design.md) - the block handing the design stage to a fresh session
- [2-requirements.md](2-requirements.md) - why a turn that runs out tells the user too little, and what changes
- [3-decisions.md](3-decisions.md) - D1 to D5, all resolved, and the assumptions
- [4-acceptance-criteria.md](4-acceptance-criteria.md) - checks against a real model and vault
- [9-reviews.md](9-reviews.md) - what each stage review found, and what became of each finding
