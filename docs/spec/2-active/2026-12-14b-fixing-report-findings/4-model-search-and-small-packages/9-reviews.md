---
created: 2026-12-14
updated: 2026-12-14
---

# Reviews: Sub-spec 4, Model, Search And The Small Packages

## Design Review

2026-12-14: not ready, with ten findings. All are fixed; D4.1 to D4.7 stay open for the user and non-blocking, so the design is ready to build once the user has answered or let the recommendations stand.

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

`screen` cannot reach the mock Setting's detached settingEl; the reviewer's scratch test passed with `within(setting.settingEl)` and `fireEvent.input`. If D4.2 takes the shared helper, 1-overview.md goes stale in three places.

Fixed: the test plan names that route; D4.2's cost names the overview's table, diagram and Entering A Package rule, which the build updates if the user chooses that option.

## For The Parent Spec

Two notes the parent's root files need, left unedited here as the handover asked.

- 2-requirements.md's In Scope, and the parent's Task references, name the release-3 fixture as the byte-for-byte guard for the system prompt. It is the prompt with no commands, skills or search, so it holds none of search-section.ts's text. This sub-spec records a second fixture, every-section-prompt.txt, before the split.
- In Scope says no existing assertion changes. MatchTally and, under D4.1, OfferedTools each change the expression of a few assertions while the asserted value stays the same: ten in all, listed in design/4-search.md and design/6-handoffs.md. The design reads the rule as protecting the claim, not the expression; the user may read it otherwise, which would drop MatchTally and settle D4.1 as suppress.
