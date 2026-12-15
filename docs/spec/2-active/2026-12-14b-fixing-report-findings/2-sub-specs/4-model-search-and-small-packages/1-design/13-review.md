---
created: 2026-12-14
updated: 2026-12-15
---

# Design Review: Sub-spec 4, Model, Search And The Small Packages

## Design Review

2026-12-14, first round: not ready, with ten findings. All are fixed.

### Des-1: The unit-test plan had no heading for most changed methods [fixed]

6-unit-tests.md covered only new classes and coverage gaps; MistralProvider.complete, GrepRequest, SearchHit, NoteGrep, DailyNoteFormat.dateOf, AgentsMdRepository.readFolder and others had no heading, and most headings named no test file.

Fixed: the plan is now 1-design/unit-tests/, one file per area, a heading per changed method with its test file.

### Des-2: Commit 8 broke typecheck [fixed]

Moving search-hit.ts breaks two engine tests that import it by path, harness-tools-open.test.ts:7 and paths-returned-by-vault-repository.test.ts:3. 07-handoffs.md also imported TagListing through the search index, which 05-search.md's re-export list leaves out.

Fixed: commit 8 repoints all four engine imports; TagListing is imported by its models path.

### Des-3: GrepRequest and SearchHit sites in search tests were unnamed [fixed]

note-grep.test.ts builds GrepRequest at eight sites and reads hit.score and matchesOutsideExcerpt in four assertions; grep-request.test.ts's selectAdmitted and datesNotes describes build GrepRequest too.

Fixed: 05-search.md and commits 10 and 11 name each site. The four assertions change their expression and keep their value; see the note below.

### Des-4: D4.1's site list was incomplete [fixed]

conversation-turn-runner-endings.test.ts:169 and :307 read index 4; retrying-chat-provider.test.ts:86-96 and account-failure-breaker.test.ts:54 and 56 pass 'none'.

Fixed: 07-handoffs.md lists them, and the count of reshaped expected values is six.

### Des-5: The index omitted 2-build/1-prompt.md [fixed]

Fixed: listed.

### Des-6: Checked assumptions left as assumptions [fixed]

tool-call.ts at 120 counted lines after the deletion, and the unused-directive failure, were both verified by the reviewer through eslint. The 240 limit leaves 10 of 13 test files clean, not 9.

Fixed: both moved out of the assumptions into 04-model.md and 08-suppressions.md; the count corrected.

### Des-7: No commit landed the D5 fallow comments [fixed]

Fixed: 1-design/11-tasks.md's Before Handing Back adds them as a last commit, after a report run shows which remain.

### Des-8: Citation drift [fixed]

wasCancelled has two production calls, SessionPanel.tsx:94 and panel-recorder.ts:67, not five; the narrowing describes run to 199, and datesNotes at 253 also stays.

Fixed: both corrected.

### Des-9: D4.1 named a factory OfferedTools does not have [fixed]

Fixed: D4.1 uses `OfferedTools.of(schemas, 'none')`.

### Des-10: The settings-tab test route was wrong [fixed]

`screen` cannot reach the mock Setting's detached settingEl; the reviewer's scratch test passed with `within(setting.settingEl)` and `fireEvent.input`. D4.2's shared helper makes 1-overview.md stale.

Fixed: the test plan names that route; 06-small-packages.md gives the overview's edits.

## Design Review, Second Round

2026-12-14, after the user settled D4.1 to D4.8: not ready, with eleven findings. All are fixed; one point is the parent's, above.

- Des-11 [fixed]: ToolCallGate.offeredToolNames calls getToolCallSchemas, which D4.1 replaces. 09-model-request.md now lists it.
- Des-12 [fixed]: endings-refused.test.ts:61 and turn-driver.test.ts:56 read complete's arguments by position. Both listed.
- Des-13 [fixed]: commit 8 missed harness-builder.ts's NoteGrep import. Commit 8 now repoints five imports.
- Des-14 [fixed]: resolved decisions carried no date. Each reads [resolved 2026-12-14].
- Des-15 [fixed]: sub-spec 1 has landed, so both assumptions could be checked. The report no longer lists the D5 union members or the unused exports ApiMessage, DateResolution, BuildSettingsPanelFn, the four Props, Success and SortField. The assumptions, the D5 table, the fallow-comment step and those M rows are gone.
- Des-16 [fixed]: 5-asking-the-model.md and the overview's shared node went stale under D4.1 and D4.2, and the vocabulary rows had no wording. 09-model-request.md and 06-small-packages.md give the edits.
- Des-17 [fixed]: several changed callers had no unit-test heading. 1-design/unit-tests/5-callers.md names each with its test file.
- Des-18 [fixed]: drifted citations in 07-handoffs.md, 04-model.md and 4-small-packages.md, and 10-grep-hits.md's note-grep lines, which commits 8 and 12 move. Corrected, or told to find by the assertion.
- Des-19 [fixed]: three new helpers took src/testUtils past ten files. They go in src/testUtils/model/ and src/testUtils/search/.
- Des-20 [fixed]: system-prompt.test.ts's withSearch at 614 was not moved with the helpers, and FakeVault's cachedRead never throws. Both named in the plan.
- Des-21 [fixed]: index.md and 1-design/11-tasks.md still spoke of a worktree; the build runs on main.

## For The Parent Spec

Two notes the parent's root files needed. Both are now in 1-requirements/2-requirements.md's In Scope.

- 1-requirements/2-requirements.md's In Scope, and the parent's Task references, name the release-3 fixture as the byte-for-byte guard for the system prompt. It is the prompt with no commands, skills or search, so it holds none of search-section.ts's text. This sub-spec records a second fixture, every-section-prompt.txt, before the split.
- In Scope says no existing assertion changes. MatchTally and OfferedTools change the expression of some assertions while the asserted value stays the same, listed in 1-design/05-search.md and 1-design/09-model-request.md. GrepHits moves the read-nothing rule from NoteGrep to SearchReport, so four note-grep assertions change their claim: 1-design/10-grep-hits.md. The user chose all three after seeing that cost; In Scope should say so.
