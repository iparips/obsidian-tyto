---
created: 2026-12-16
updated: 2026-12-16
---

# #12: Refuse search patterns that could freeze Obsidian

Issue: [#12](https://github.com/iparips/obsidian-tyto/issues/12)

Closes #12

Spec: [docs/spec/2-active/2026-12-16-stopping-a-runaway-search](https://github.com/iparips/obsidian-tyto/tree/claude/issue-12-20261216-0100/docs/spec/2-active/2026-12-16-stopping-a-runaway-search/index.md). Decision record: [ADR 2](https://github.com/iparips/obsidian-tyto/blob/claude/issue-12-20261216-0100/docs/developer/architecture/ADRs/2026-12-16b-guarding-search-patterns.md).

## Motivation

grep_notes runs the model's regular expression on the UI thread, and a backtracking pattern such as `.*\s.*\s.*dentist` on one long line froze Obsidian for tens of seconds. A match cannot be interrupted, so the pattern has to be refused before it runs.

## Outline

- Before matching, the grep and its tag lines refuse two shapes: a quantified group such as `(\w+\s?)+`, and repeats whose choices multiply past 50. A repeat counts max - min + 1; `*`, `+` and `{n,}` count 50, so `.*` alone passes and fixed counts such as `\d{4}` are free.
- A refusal fails as an invalid pattern does, naming the rule, the product and what to send instead. An invalid pattern still gets today's message first.
- grep_notes's pattern description gains one sentence naming the refused shapes, so the model is told something new.
- Matching stays on JavaScript's RegExp. No dependency is added: the earlier re2js build on this branch is removed.
- Known limits, accepted in ADR 2: some fast patterns are refused, one `.*` on a line of tens of thousands of characters can still take seconds, and a pattern at the cap takes about a second on a 10 MB vault.

## Test plan

- Unit tests cover each token kind and both rules, with timing tests whose inputs freeze today's RegExp for 4 to 6 seconds and finish in under a second here.
- Hand checks on desktop and a phone, in the spec's acceptance criteria.
- An eval run of the cases that call grep_notes, requested by this run.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
