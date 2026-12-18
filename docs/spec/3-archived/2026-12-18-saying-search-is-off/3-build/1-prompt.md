---
created: 2026-12-18
updated: 2026-12-18
---

# Build Prompt: Saying Search Is Off

Starts the build session for this spec. Pass this file to new-agent-tab.

```text
Build the spec in docs/spec/3-archived/2026-12-18-saying-search-is-off: with search off the prompt says so and links to Tyto's settings through a new obsidian://tyto-settings handler, the engine reads the search setting live, and the evals and docs follow.

Read up front: index.md, 2-design/2-design.md, 2-design/8-decisions.md, 1-requirements/2-decisions.md. Then, before the commit that needs it:
- step 1: 2-design/5-settings.md § The obsidian://tyto-settings Link, unit-tests/4-link-and-tools.md
- step 2: 5-settings.md § Reading Search Live, unit-tests/5-live-setting.md
- step 3: 3-prompt-changes.md, 4-fixture.md, unit-tests/1-index.md, 2-prompt-sections.md, 3-skills-and-fixtures.md
- step 4: 3-prompt-changes.md § The ask_user Description
- step 5: 6-evals.md, unit-tests/6-evals.md
- step 6: 7-docs.md

Repo conventions: CONTRIBUTING.md § Code Conventions, Package Layout, Tests and Code Review; CLAUDE.md § Prompt Changes Are Behaviour Changes and § Never Commit A Session Transcript.

Verify before trusting:
- TurnOpener is constructed at exactly the five sites 5-settings.md lists; grep `new TurnOpener(` and `new HarnessToolsService(`.
- CaseFields.readBoolean returns false for an absent key (src/testUtils/evals/case/parse/case-fields.ts:81-87), which is why search_enabled needs its own default.
- The line numbers 2-design.md § References cites, read 2026-12-18.

Re-record both fixtures from the built prompt and diff each against 4-fixture.md before committing: a difference is a wording drift to fix in code, not in the fixture.

Do not run bun run verify mid-build: it reformats the whole repo. Run bun run typecheck and the touched test files per commit, then the gate once at the end. Never run the eval suite.

End-to-end, beyond the unit suite: in a dev vault, with search off, ask a question in the panel, click the reply's link, and check Obsidian's settings open on Tyto's tab. 1-requirements/3-acceptance-criteria.md holds the rest for Ilya.

Load the sdd skill and run its Build workflow.
```
