---
created: 2026-12-18
updated: 2026-12-18
---

# Decisions: Updating The Dependencies

No open decisions. The issue settles what happens to a major update that breaks: it is held back, raised as a decision in the design stage's decisions file, and the rest ships.

## Assumptions

- `bun outdated`, run under Bun 1.3.13 before the update, is the list of packages behind. If Bun 1.4 reports a different list, the table follows the later run and says so.
- A major update is judged by trying it under `bun run verify`, not by the peer ranges its neighbours declare. A peer range left unmet where verify passes is named in the pull request. If such an update fails at run time outside verify, the hand checks in the acceptance criteria show it.
- The `eslint-plugin-n` override still has its reason while @microsoft/eslint-plugin-sdl 1.1.0, which eslint-plugin-obsidianmd 0.6.0 pulls in, pins eslint-plugin-n 17.10.3. If sdl has moved on, the override comes out.
