---
created: 2026-12-18
updated: 2026-12-18
---

# Review Notes: Updating The Dependencies

## Design Review

2026-12-18. The reviewer said not ready; with the fixes below the design is ready to build, D1 and D2 going to Ilya.

### Des-1: Adding a bare version with bun add writes an exact pin [fixed]

The build order said to add each update "through `bun add` with each version". The reviewer ran `bun add minimatch@11.0.17` and package.json gained `"minimatch": "11.0.17"`, dropping the caret.

Fixed: 1-design.md says a caret package is added as `<pkg>@^<version>` and an exact one with `--exact`, and step 2 points at the table's Pin column.

### Des-2: Two decisions are open [parked]

D1, TypeScript 7, and D2, ESLint 10, are both open. The reviewer reproduced both failures.

Parked: they stay as D1 and D2 in 2-decisions.md for Ilya. Both are non-blocking, since the requirements ship the rest of the updates whatever he decides, so the build takes each recommendation and holds the update back.

### Des-3: Two checked assumptions are still in the requirements' decisions file [fixed]

The `bun outdated` list matches under both Bun versions, and the eslint-plugin-n override's reason still holds. Fixed: both are gone from 1-requirements/2-decisions.md; the design's Out Of Scope records the override.

### Des-4: The build order does not say how Bun 1.4.5 reaches PATH [fixed]

A CI run installs the old pin, and `bun run build` run by the new binary still bundles with the old one on PATH. Fixed: the Build Order says to put Bun 1.4.5 first on PATH, and where a CI run gets it.

### Des-5: Backticks in a table, mixed backticks, and hook names with no system [fixed]

Fixed: the Behaviour Change table carries no backticks, the sentences at 1-design.md:43, 47 and 64 and 2-decisions.md:14 backtick one kind of name, and D2 names the hooks' system, Session.
