---
created: 2026-12-15
updated: 2026-12-16
---

# Assumptions: Judging A Branch Against The Skill

The requirements' assumptions on fork pull requests, agent-config's moving main and test files carry over unchanged. These are the design's. Prompt caching across calls and the library's setup check were checked, and are stated where they are used.

## Signing In

- A token from claude setup-token signs in claude -p in CI. Checked so far: with a bogus CLAUDE_CODE_OAUTH_TOKEN, the full flag set read it ahead of the keychain login and failed with a 401, exit 1. A real token was not tried, since making one needs a browser; the acceptance criteria's first check does it. Community reports conflict on whether such tokens work with claude -p. If it fails, CI swaps the secret for ANTHROPIC_API_KEY (D1) and every flag stays.
- The token lasts about a year. The official docs call it long-lived; the year comes from community reports. Expiry shows as a 401 in logs/judge.log, and the fix is a new token, which Tyto's doc says.
- ANTHROPIC_API_KEY outranks the token. A developer with the key exported locally is billed to it rather than their subscription; the context is the same either way.

## Claude Code's Behaviour

- --system-prompt-file stays accepted. Version 2.1.347 takes it though --help does not list it, and CI pins that version. If a later version drops it, the system prompt moves to --system-prompt: at about 36 KB it fits Linux's 128 KB limit on one argument.
- --json-schema keeps returning structured_output on the result line. If it stops, ClaudeStreamJson.read parses the result text as JSON instead, and the retry covers a bad answer.
- The residue in D9 stays near 630 tokens. A Claude Code upgrade that grows it moves both local and CI together; the agreement check compares the two, not an absolute figure.

## Running

- Thirty Opus calls, four at a time, fit in the 30-minute job with the coverage run. Each trial call with Haiku took about 9 seconds; Opus with thinking is slower. If runs come close, the cap or the concurrency moves, both one constant.
- The subscription's rate limits allow four concurrent calls. If they bite, calls fail, are retried once, and the step fails naming them (D12), and JUDGE_CONCURRENCY drops.
