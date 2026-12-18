---
created: 2026-12-18
updated: 2026-12-18
---

# Decisions: Updating The Dependencies

No open decisions. The issue settles what happens to a major update that breaks: it is held back, raised as a decision in the design stage's decisions file, and the rest ships.

## Assumptions

- A major update is judged by trying it under `bun run verify`, not by the peer ranges its neighbours declare. A peer range left unmet where verify passes is named in the pull request. If such an update fails at run time outside verify, the hand checks in the acceptance criteria show it.
