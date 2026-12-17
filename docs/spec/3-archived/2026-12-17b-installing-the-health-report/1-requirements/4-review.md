---
created: 2026-12-17
updated: 2026-12-17
---

# Requirements Review Notes

## Requirements Review

2026-12-17. Verdict: not ready, on findings 1 to 3. All are fixed, and the stage is ready.

### Req-1: The unchanged-report check compares an empty report [fixed]

At 73321bd priorities.md lists 0 files with findings, so two copies match even if the package lost every finding.

Fixed: the baseline and the check both run with src/planted.ts in place. A planted file in a scratch clone gave the same ranked findings before and after the change.

### Req-2: The local main prerequisite is out of date [fixed]

HEAD is 73321bd, level with origin/main, not 19 commits behind.

Fixed: the bullet is gone.

### Req-3: The library's spec is neither linked nor quoted [fixed]

3-decisions.md leans on the library's own spec without giving its path.

Fixed: linked from 3-decisions.md and from References.

### Req-4: The archived specs bullet misses the Out of Scope bar [fixed]

Nobody proposed editing the archived specs.

Fixed: the bullet is gone.

### Req-5: An assumption runs to three sentences [fixed]

The text-generation skill allows two per bullet.

Fixed: cut to two.
