---
created: 2026-12-14
updated: 2026-12-14
---

# Reviews: Sub-spec 4, Model, Search And The Small Packages

## Design Review

2026-12-14, first round: not ready, with ten findings. All are fixed.

### Des-1: The unit-test plan had no heading for most changed methods [fixed]

6-unit-tests.md covered only new classes and coverage gaps; MistralProvider.complete, GrepRequest, SearchHit, NoteGrep, DailyNoteFormat.dateOf, AgentsMdRepository.readFolder and others had no heading, and most headings named no test file.

Fixed: the plan is now unit-tests/, one file per area, a heading per changed method with its test file.

### Des-2: Commit 8 broke typecheck [fixed]

Moving search-hit.ts breaks two engine tests that import it by path, harness-tools-open.test.ts:7 and paths-returned-by-vault-repository.test.ts:3. 6-handoffs.md also imported TagListing through the search index, which 4-search.md's re-export list leaves out.

Fixed: commit 8 repoints all four engine imports; TagListing is imported by its models path.

### Des-3: GrepRequest and SearchHit sites in search tests were unnamed [fixed]

note-grep.test.ts builds GrepRequest at eight sites and reads hit.score and matchesOutsideExcerpt in four assertions; grep-request.test.ts's selectAdmitted and datesNotes describes build GrepRequest too.

Fixed: 4-search.md and commits 10 and 11 name each site. The four assertions change their expression and keep their value; see the note below.

### Des-4: D4.1's site list was incomplete [fixed]

conversation-turn-runner-endings.test.ts:169 and :307 read index 4; retrying-chat-provider.test.ts:86-96 and account-failure-breaker.test.ts:54 and 56 pass 'none'.

Fixed: 6-handoffs.md lists them, and the count of reshaped expected values is six.

### Des-5: The index omitted 0-prompt-build.md [fixed]

Fixed: listed.

### Des-6: Checked assumptions left as assumptions [fixed]

tool-call.ts at 120 counted lines after the deletion, and the unused-directive failure, were both verified by the reviewer through eslint. The 240 limit leaves 10 of 13 test files clean, not 9.

Fixed: both moved out of the assumptions into 3-model.md and 7-suppressions.md; the count corrected.

### Des-7: No commit landed the D5 fallow comments [fixed]

Fixed: 7-tasks.md's Before Handing Back adds them as a last commit, after a report run shows which remain.

### Des-8: Citation drift [fixed]

wasCancelled has two production calls, SessionPanel.tsx:94 and panel-recorder.ts:67, not five; the narrowing describes run to 199, and datesNotes at 253 also stays.

Fixed: both corrected.

### Des-9: D4.1 named a factory OfferedTools does not have [fixed]

Fixed: D4.1 uses `OfferedTools.of(schemas, 'none')`.

### Des-10: The settings-tab test route was wrong [fixed]

`screen` cannot reach the mock Setting's detached settingEl; the reviewer's scratch test passed with `within(setting.settingEl)` and `fireEvent.input`. D4.2's shared helper makes 1-overview.md stale.

Fixed: the test plan names that route; 5-small-packages.md gives the overview's edits.

## Design Review, Second Round

2026-12-14, after the user settled D4.1 to D4.8: not ready, with eleven findings. All are fixed; one point is the parent's, above.

- Des-11 [fixed]: ToolCallGate.offeredToolNames calls getToolCallSchemas, which D4.1 replaces. 8-model-request.md now lists it.
- Des-12 [fixed]: endings-refused.test.ts:61 and turn-driver.test.ts:56 read complete's arguments by position. Both listed.
- Des-13 [fixed]: commit 8 missed harness-builder.ts's NoteGrep import. Commit 8 now repoints five imports.
- Des-14 [fixed]: resolved decisions carried no date. Each reads [resolved 2026-12-14].
- Des-15 [fixed]: sub-spec 1 has landed, so both assumptions could be checked. The report no longer lists the D5 union members or the unused exports ApiMessage, DateResolution, BuildSettingsPanelFn, the four Props, Success and SortField. The assumptions, the D5 table, the fallow-comment step and those M rows are gone.
- Des-16 [fixed]: 5-asking-the-model.md and the overview's shared node went stale under D4.1 and D4.2, and the vocabulary rows had no wording. 8-model-request.md and 5-small-packages.md give the edits.
- Des-17 [fixed]: several changed callers had no unit-test heading. unit-tests/5-callers.md names each with its test file.
- Des-18 [fixed]: drifted citations in 6-handoffs.md, 3-model.md and 4-small-packages.md, and 9-grep-hits.md's note-grep lines, which commits 8 and 12 move. Corrected, or told to find by the assertion.
- Des-19 [fixed]: three new helpers took src/testUtils past ten files. They go in src/testUtils/model/ and src/testUtils/search/.
- Des-20 [fixed]: system-prompt.test.ts's withSearch at 614 was not moved with the helpers, and FakeVault's cachedRead never throws. Both named in the plan.
- Des-21 [fixed]: 1-index.md and 7-tasks.md still spoke of a worktree; the build runs on main.

## Build Review

2026-12-14, self-review of commits 9674f47 to 7c382ed: ready, with five findings. Three are fixed in the working tree; two are spec corrections made during the build. Coverage: [test-coverage/1-index.md](test-coverage/1-index.md).

### Build-1: GrepNarrowing exposed its three filters [fixed]

src/search/grep/grep-narrowing.ts declared pathPattern, paths and excludePathPattern readonly public. No caller reads them; GrepRequest delegates through admits, narrows and describe.

Fixed: the three are private. span stays public, since GrepRequest.selectAdmitted reads it.

### Build-2: The hasEditor comments still explained a cast [fixed]

src/commands/opened-note-wait.ts and src/engine/note-binding/note-opener.ts kept "instanceof rather than a cast" above a call to MarkdownViews.findShowing, which owns the instanceof now.

Fixed: both comments keep only the deferred-leaf fact the caller relies on.

### Build-3: 7-suppressions.md cited pre-build line numbers [fixed]

mistral-provider.ts's loop moved from line 85 to 86 and grep-hits.ts's constructor from 7 to 8.

Fixed: the table gives the post-build lines and says recorder.test.ts's two findings belong to D13.

### Build-4: engine-factory.ts passed choiceOffered, which the design missed [fixed]

src/wiring/engine-factory.ts passed an explicit true; deleting the parameter failed typecheck there.

Fixed in commit 71af82d, and design/6-handoffs.md now lists the site.

### Build-5: CommandMatches alone left CommandPicker over 20 lines [fixed]

Fixed in commit 72f47f9 by also extracting CommandQuery; design/5-small-packages.md names it. 7-tasks.md step 6 likewise now keeps SkillFrontmatter's export, which the parser reads.

### Checks

| Check             | Result                                                                                                                                                          |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Design delta      | Pass after Build-4 and Build-5. Every D4 decision has its commit; the every-section fixture and release-3 fixture are unchanged since commit 2.                 |
| Unrequested edits | Pass. The 1-overview, 2-vocabulary and 5-asking-the-model edits are the ones the design names; version-bump.mjs is untouched and unstaged.                      |
| New branch tests  | Pass. Every new branch is [y] or reached through its caller; see the coverage index.                                                                            |
| Leftovers         | Pass. No TODO, console.log, debugger or local path added under src.                                                                                             |
| Report            | bun run report, run twice: the eight packages list only the findings in design/7-suppressions.md, plus recorder.test.ts's onstop and ondataavailable under D13. |
| Suite             | 2839 passed, 1 skipped; typecheck and lint clean.                                                                                                               |

### Open questions

None.

### Pre-existing

- SearchToolsService (Engine Tools) takes five constructor parameters; sub-spec 2's.
- HarnessToolsService and ModelService (Engine) take seven and five; sub-spec 2's.
- RetryingChatProvider (Evals) has a resolve parameter without Fn and a for loop; outside the eight packages.

## For The Parent Spec

Two notes the parent's root files needed. Both are now in 2-requirements.md's In Scope.

- 2-requirements.md's In Scope, and the parent's Task references, name the release-3 fixture as the byte-for-byte guard for the system prompt. It is the prompt with no commands, skills or search, so it holds none of search-section.ts's text. This sub-spec records a second fixture, every-section-prompt.txt, before the split.
- In Scope says no existing assertion changes. MatchTally and OfferedTools change the expression of some assertions while the asserted value stays the same, listed in design/4-search.md and design/8-model-request.md. GrepHits moves the read-nothing rule from NoteGrep to SearchReport, so four note-grep assertions change their claim: design/9-grep-hits.md. The user chose all three after seeing that cost; In Scope should say so.
