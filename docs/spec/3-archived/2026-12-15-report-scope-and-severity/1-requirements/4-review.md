---
created: 2026-12-15
updated: 2026-12-15
---

# Requirements Review Notes

## Requirements Review

2026-12-15. Verdict: not ready. Six findings fixed; one parked as D6, which the user resolved the same day, so the stage is ready.

### Req-1: The colour examples use a CRAP this spec removes [fixed]

With the harness in coverage, turn-driver.ts has CRAP 5, down from 10.4, and no harness source file reaches 10. The heading check and D3's scenario could not pass once built.

Fixed: both now use src/session/transcript/document/transcript-entry-lines.ts, CRAP 12.7 with no findings. Motivation keeps turn-driver.ts, since it describes today.

### Req-2: The scope leaves eslint.config.mjs's harness exemptions unsaid [parked]

eslint.config.mjs exempts src/testUtils from the package-import rule (line 54) and two type rules (lines 92, 134). Linting the harness without them fails with 41 errors in 18 files, 40 of them deep imports.

Parked: D6.

### Req-3: The guard test has no definition of a test glob [fixed]

The configs hold globs of different roles: Vitest's test include, the import-rule ignore, eval entry files. "Equal the module's list" was ambiguous for most of them.

Fixed: In Scope defines the module's globs, names the two configs the guard checks, and puts globs of other roles outside it.

### Req-4: "Nothing names a Tyto path" overreaches [fixed]

The src root is hard-coded in scope-files.mjs, change-counts.mjs and four page files, and reports/ in priorities-markdown.mjs.

Fixed: In Scope narrows to Tyto's test folders, and Out of Scope gives the src root and reports folder to the extraction.

### Req-5: Out of Scope omits fixing the harness's new findings [fixed]

D4 hands them to sub-spec 5, but nothing stopped a designer taking them on.

Fixed: Out of Scope names them and their owner.

### Req-6: D3 misdescribes today's panel [fixed]

details-pane.mjs lines 61 to 73 list commit counts for Changes, and file-findings.mjs turns hotspot scores into findings. Only CRAP is missing today.

Fixed: D3's explanation says so.

### Req-7: Sub-spec 5's review state is stale [fixed]

Its design was reviewed on 2026-12-14; what remains is the user's review.

Fixed: In Scope and D4 now say the user's review.
