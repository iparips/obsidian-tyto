---
created: 2026-12-15
updated: 2026-12-15
---

# Review Notes

## Design Review

2026-12-15. The reviewer's verdict: not ready, on six checks. All nine findings are fixed, and the design is ready, with D6.1 to D6.5 open and non-blocking for the user.

### Des-1: F1 is not green on its own [fixed]

lint:fallow reads reports/coverage/coverage-final.json, which nothing writes until test:coverage, and reports/ is gitignored. In a fresh clone fallow exited 2 on the missing file.

Fixed: the coverage gate is F1 and fallow F2; 03-gate.md says why.

### Des-2: Test .tsx files lose the onChange check [fixed]

The Test limits block's loop-only no-restricted-syntax replaces the existing block's options for test .tsx files. A scratch config's `--print-config` on SessionPanel.test.tsx showed the onChange selector gone.

Fixed: the Test limits block lists ON_CHANGE after the loops, in 03-gate.md.

### Des-3: Stale docs carry no replacement text [fixed]

08-tasks.md named doc lines without new text, cited a Build section 3-code-health-report.md does not have, and missed AGENTS.md line 93 and the Findings never fail bullet.

Fixed: 09-docs.md holds the replacement text for each, by commit.

### Des-4: Changed methods without a unit-test heading [fixed]

HarnessToolsFactory's moved methods, SessionChannels.forLeaf and buildSessionProgress, SessionStartingPoint, the controller's constructor, main.ts's two methods, RunSession.buildEngine and the gate's entry had none.

Fixed: unit-tests/4-moved-and-changed.md names each and the test that reaches it; each class heading names its test file.

### Des-5: happy-dom's document.hidden always reads false [fixed]

The hidden case could not pass with the global stubbed alone, and the settings tab's builder needs app.commands, which the planned app lacked.

Fixed: 06-main.md names the spy on document.hidden and FakeCommandRegistry's commands in the test's app.

### Des-6: The shallow-checkout assumption was checkable [fixed]

The reviewer ran health with coverage in a depth-1 clone: same result as the full worktree.

Fixed: the assumption left decisions/1-index.md; 03-gate.md states the result.

### Des-7: G8's test change was underspecified [fixed]

test-files.test.mjs's findSourceBlock would match eslint.config.mjs's no-restricted-imports block at line 55 first.

Fixed: 03-gate.md has it find the Source limits block by its max-params rule.

### Des-8: Two reference ranges had drifted [fixed]

coverage-gaps.mjs is 35 lines and .fallowrc.jsonc 21.

Fixed: 02-design.md cites both ranges as they are.

### Des-9: Small inaccuracies [fixed]

G5 needed a W8 that does not exist, G7 omitted W4, TurnResult's file count was 30 rather than 26, and 08-tasks.md promised three regression checks and listed two.

Fixed: each corrected in 03-gate.md, 02-design.md and 08-tasks.md.
