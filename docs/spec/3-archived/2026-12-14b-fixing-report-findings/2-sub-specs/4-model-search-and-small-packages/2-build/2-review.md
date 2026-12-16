---
created: 2026-12-14
updated: 2026-12-15
---

# Build Review: Sub-spec 4, Model, Search And The Small Packages

## Build Review

2026-12-14, self-review of commits 9674f47 to 7c382ed: ready, with five findings. Three are fixed in the working tree; two are spec corrections made during the build. Coverage: [3-build/test-coverage/1-index.md](test-coverage/1-index.md).

### Build-1: GrepNarrowing exposed its three filters [fixed]

src/search/grep/grep-narrowing.ts declared pathPattern, paths and excludePathPattern readonly public. No caller reads them; GrepRequest delegates through admits, narrows and describe.

Fixed: the three are private. span stays public, since GrepRequest.selectAdmitted reads it.

### Build-2: The hasEditor comments still explained a cast [fixed]

src/commands/opened-note-wait.ts and src/engine/note-binding/note-opener.ts kept "instanceof rather than a cast" above a call to MarkdownViews.findShowing, which owns the instanceof now.

Fixed: both comments keep only the deferred-leaf fact the caller relies on.

### Build-3: 08-suppressions.md cited pre-build line numbers [fixed]

mistral-provider.ts's loop moved from line 85 to 86 and grep-hits.ts's constructor from 7 to 8.

Fixed: the table gives the post-build lines and says recorder.test.ts's two findings belong to D13.

### Build-4: engine-factory.ts passed choiceOffered, which the design missed [fixed]

src/wiring/engine-factory.ts passed an explicit true; deleting the parameter failed typecheck there.

Fixed in commit 71af82d, and 1-design/07-handoffs.md now lists the site.

### Build-5: CommandMatches alone left CommandPicker over 20 lines [fixed]

Fixed in commit 72f47f9 by also extracting CommandQuery; 1-design/06-small-packages.md names it. 1-design/11-tasks.md step 6 likewise now keeps SkillFrontmatter's export, which the parser reads.

### Checks

| Check             | Result                                                                                                                                                             |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Design delta      | Pass after Build-4 and Build-5. Every D4 decision has its commit; the every-section fixture and release-3 fixture are unchanged since commit 2.                    |
| Unrequested edits | Pass. The 1-overview, 2-vocabulary and 5-asking-the-model edits are the ones the design names; version-bump.mjs is untouched and unstaged.                         |
| New branch tests  | Pass. Every new branch is [y] or reached through its caller; see the coverage index.                                                                               |
| Leftovers         | Pass. No TODO, console.log, debugger or local path added under src.                                                                                                |
| Report            | bun run report, run twice: the eight packages list only the findings in 1-design/08-suppressions.md, plus recorder.test.ts's onstop and ondataavailable under D13. |
| Suite             | 2839 passed, 1 skipped; typecheck and lint clean.                                                                                                                  |

### Open questions

None.

### Pre-existing

- SearchToolsService (Engine Tools) takes five constructor parameters; sub-spec 2's.
- HarnessToolsService and ModelService (Engine) take seven and five; sub-spec 2's.
- RetryingChatProvider (Evals) has a resolve parameter without Fn and a for loop; outside the eight packages.
