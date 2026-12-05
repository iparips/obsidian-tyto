---
created: 2026-12-05
updated: 2026-12-05
---

# Implementation Prompt

Hands the build to a fresh session. Paste the block whole.

```text
Build the eval suite specified in docs/spec/3-archived/2026-09-11c-eval-suite: a
manually run Vitest suite that drives the shipped engine and the real Mistral
model over an invented sample vault, and checks what the model did.

Read 1-index.md, 2-requirements.md, design/1-index.md and design/2-eval-run.md
first. 5-tasks.md owns the build order: thirteen commits in three phases. Read
each design folder and its unit-tests file just before the group that builds it.
All eleven decisions are resolved, so nothing in decisions/ is waiting on you.

Conventions are in CLAUDE.md and docs/developer/architecture/1-overview.md.

Verify these before trusting them; they were read on 2026-12-05 at 8385983. The
date seam's edited lines in design/3-date-seam.md. That EngineFactory takes its
ChatProvider in build, so no setting carries the key. That anEngine differs from
EngineFactory's wiring as design/2-eval-run.md says, which is why the runner
does not use it. That MistralProvider fails with "API responded <status>",
which RetryingChatProvider matches.

The unit suite was green at 1682 tests across 118 files. Run bun run test and
bun run lint, not bun run verify, until group 13.

Every note in evals/vault is invented: never draw one from a real vault or a
transcript, and never commit a transcript.

Stop after group 9 and ask before any run with MISTRAL_API_KEY set: every run is
paid for. 4-acceptance-criteria.md needs Obsidian or a key; do not run it
yourself, say the work is ready for it.

If the spec is wrong about the code, fix the spec and say so rather than
building around it.
```
