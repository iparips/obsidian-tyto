---
created: 2026-12-15
updated: 2026-12-15
---

# Isolation: Judging A Branch Against The Skill

## Decisions

### D8: Which flags make a local judge call see what a CI call sees? [resolved 2026-12-15]

--safe-mode, --setting-sources '', --strict-mcp-config, --tools '', --system-prompt-file and --permission-mode dontAsk, run from an empty temporary folder. Settled by the design: every flag was run from a scratch folder with Claude Code 2.1.347, and the set signs in from the keychain login or CLAUDE_CODE_OAUTH_TOKEN.

claude -p, run from the repo, loads the developer's CLAUDE.md files, settings, skills and hooks, which CI does not have. --bare shuts them all out but reads only ANTHROPIC_API_KEY, and D1 picks the OAuth token.

Scenario: a developer judges a branch locally, then CI judges the same commit. The developer compares the two.

- --bare: both runs isolated, but CI needs an API key billed per run, which D1 keeps only as the fallback.
- The flag set from an empty folder: both runs carry about 630 tokens of fixed context, against 5248 from the repo with nothing shut out.
- No isolation: the local run judges with the developer's CLAUDE.md in view, and the two disagree for reasons the report cannot show.

| Option            | Cost                                                                   |
| ----------------- | ---------------------------------------------------------------------- |
| --bare            | An API key in CI, and locally too, since --bare refuses the login       |
| The flag set      | Seven flags, one of them absent from --help; a residue, per D9          |
| No isolation      | Local and CI findings that differ, and an agreement check that fails    |

Recommend the flag set, with CI pinned to the version it was checked against.

### D9: Can the judge see only the rubric, the file and its diff? [resolved 2026-12-15]

No. A fixed residue reaches the model under any OAuth login, and the design accepts it. Settled by the design; the requirements line is changed to say so.

With every flag in D8, the model still listed an Agent SDK identity line, the signed-in account's email, and an environment block: working directory, platform, shell, OS, model and date. The requirements said the judge sees the rubric, the file and its diff, and nothing else.

Scenario: CI's judge runs on Linux from /tmp, the local one on macOS from /var/folders, and the CI token may not carry the account's email.

- Accept the residue: the two calls differ by a platform line, a path and perhaps the email, under 150 tokens. None of it bears on the rubric.
- Remove it: only --bare does, which takes an API key in both places.

| Option             | Cost                                                      |
| ------------------ | --------------------------------------------------------- |
| Accept the residue | A requirement worded to match what Claude Code allows      |
| --bare everywhere  | An API key locally and in CI, against D1                  |

Recommend accepting it. The agreement check's token comparison tells a residue of under 150 tokens from a leak of hundreds.

Requirements line changed, in In Scope, The judge: "The judge sees the rubric, the file and its diff, and nothing else" now reads "The judge sees the rubric, the file and its diff, and nothing from the repo or the developer's setup. Claude Code's own fixed context, the same in both places but for the platform, still reaches it."
