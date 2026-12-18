---
created: 2026-12-18
updated: 2026-12-18
---

# Review Notes: Updating The Dependencies

## Requirements Review

2026-12-18. The reviewer said not ready; with the fixes below, the requirements are ready.

### Req-1: The peer-range assumption holds back every major, yet no decision is open [fixed]

The assumption read a neighbour's peer range that excludes a new major as a breakage. Every major in scope fails that test today, eslint 10 on @microsoft/eslint-plugin-sdl's `^9` peer among them, and the rule is stricter than the issue's own test.

Fixed: the assumption now judges a major by trying it under `bun run verify`, and the pull request names any peer range left unmet. Not parked, since the issue already says what a breaking major becomes: held back, raised for Ilya, the rest shipped.

### Req-2: The issue's goal is dropped, leaving TypeScript 6 undecided [fixed]

The issue asks for "its latest release that works with the rest of the stack"; the requirements said only "apply each major update". TypeScript 6.0.3 fits typescript-eslint's `<6.1.0` peer range where 7.1.2 does not.

Fixed: Motivation states the goal, and In Scope takes a package's latest working release where its latest major does not work.

### Req-3: The issue's evals clause is dropped [fixed]

Fixed: In Scope asks for an eval run only where an update changes the turn loop, the system prompt or a tool's schema.

### Req-4: A section outside the format [fixed]

Rules From The Issue sat between Out Of Scope and References. Fixed: its two rules are In Scope bullets.

### Req-5: The date check's setup cannot produce its Then [fixed]

The shared setup seeded no note dated last Tuesday. Fixed: the check's Given adds a daily note for last Tuesday and the Daily notes core plugin, which date search needs.

### Req-6: The edit check says "bound" where the repo's vocabulary says "target" [fixed]

Fixed: the Given reads "the panel targeting it", per docs/developer/architecture/2-vocabulary.md.

### Req-7: "The lead" is never identified, and one bullet backticks two kinds of name [fixed]

Fixed: the bullet names Ilya, the issue's author, and the obsidian package is no longer backticked beside `minAppVersion`.
