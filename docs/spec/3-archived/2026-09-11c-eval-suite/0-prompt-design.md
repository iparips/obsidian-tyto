---
created: 2026-12-05
updated: 2026-12-05
---

# Design Prompt

Paste the block below into a fresh session to design this spec.

```text
Design docs/spec/3-archived/2026-09-11c-eval-suite. This is design only: write no production code and change nothing under src/.

Read 1-index.md, 2-requirements.md, 3-decisions.md and 4-acceptance-criteria.md, in that order. D1 to D4 are settled: the Obsidian API is faked beneath real tools and the real model, a command's effect is declared by its case, the sample vault is written by hand, and the pinned model is mistral-medium-latest. Implement them, do not reopen them.

The change: an eval suite, run by its own command, that loads a hand-written sample vault into the Obsidian fakes, runs each case's utterance through the real engine and Mistral several times, records every tool call with its result, and checks the calls and the vault diff against the case.

Load the sdd skill and follow references/design-conventions.md, plus AGENTS.md and docs/developer/architecture/1-overview.md. Behaviour inside src is unchanged, so the combined sequence diagram shows one eval run rather than a before and after. Drop the logging section.

Verify before trusting, as read on 2026-12-05:
- anEngine in src/testUtils/builders.ts takes any ChatProvider, and wires the turn as src/wiring/engine-factory.ts does.
- FakeVault holds tags pre-parsed through withTags, and asMetadataCache is shaped rather than implemented. Nothing parses tags out of note text.
- src/model/prompt/index.ts:29 calls DateMessage.build(Today.of()) with no way to pass a date in, and DateToolService is built with its default clock in both engine-factory.ts and builders.ts.
- The edit tools are replace_text, insert_text, insert_at and write_note: sixteen tools in src/engine/tools/tool-schemas.ts.

The question with teeth is how a note on disk becomes what the fakes answer, tags above all. The fake vault must derive tags and frontmatter from the note text the way Obsidian does, and FR18 and FR19 want that behaviour pinned by tests. Say where the parsing lives, what it handles, and which of Obsidian's tag rules it leaves out on purpose.

Second: pinning the date (FR6) needs a seam in src, since the prompt's date has none. Keep it to the smallest constructor or parameter change, and say it is the one production change the suite needs.

Secondary but in scope: the sample vault's outline (folders, roughly how many notes, which cases need what), the case file format, and the CI workflow beside .github/workflows/build.yml.

Plan unit tests for the runner and the fakes beside the existing tests under src/testUtils and src/search/tests. Run bun run test and bun run lint to check your reading, not bun run verify: verify reformats the whole repo.

Every note in the sample vault is invented. Never draw one from a real vault or a session transcript.

If the spec is wrong about the code, fix the spec and say so rather than designing around it.
```
