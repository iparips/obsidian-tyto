---
created: 2026-12-04
updated: 2026-12-04
---

# Build Prompt

Paste the block below into a fresh session to build this spec.

```text
Build docs/spec/2-active/2026-12-04-review-parity-with-open-or-create: replace React with Preact, lint with obsidianmd 0.6.0 at zero warnings, rename src/test-support to src/testUtils, fix the release trigger and install's settings carry-over, and clear the audit advisories.

Read 2-requirements.md, 3-decisions.md and 7-tasks.md up front. 7-tasks.md is the build order, one commit group per heading. Read 5-design-review-parity.md before group 3, and its onChange and mounting sections again before group 5. Read 6-unit-tests.md before group 5. Read 4-acceptance-criteria.md last.

AGENTS.md owns the repo's conventions: branching, commits, tests, and running verify only at the end with its reformatting committed on its own. Load the code-generation and code-unit-tests skills before writing code. Leave each group in the tree and say it is ready to commit; do not commit unasked.

The other plugin's changes are in ../open-or-create-file-obsidian-plugin, commits bda4343, 2d91a46, cbfd386, 83f44bd and 85a7a33. Use them as worked examples, not as code to copy: Tyto's tsconfig, workflow and test layout differ.

Verify before trusting, as read on 2026-12-04:
- The onChange rule in the design reports exactly InputRow.tsx:41, CommandPicker.tsx:32 and AllowedEntries.tsx:38.
- The no-blur cases in 6-unit-tests.md fail with onChange still in place. A case that passes is blurring somewhere.
- Vitest 4 clears the tinypool advisories, and the lowest happy-dom, minimatch and obsidian releases named in the design exist and clear theirs. Check with bun audit after each step.
- tsc resolves preact/hooks under moduleResolution node; 3-decisions.md says what to do if not.
- The line numbers the design and tasks cite. Earlier groups shift them.

The end-to-end check is 4-acceptance-criteria.md, run on a real vault after ./install. The panel check is a judgement: a panel that renders but does not update points at a hook or an event that moved.

If the spec is wrong about the code, fix the spec and say so rather than building around it.
```
