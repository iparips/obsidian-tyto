---
created: 2026-12-15
updated: 2026-12-15
---

# The Judge

An in-process step, judge, run by the bin after the tool steps and before report-page. Off without --base, with the note `runs only with --base`; off too when steps.judge is false. BranchJudge (Report, new) is its body, as ReportPageWriter is report-page's. What the prompt holds and what the log records are in [05-judge-prompt-and-log.md](05-judge-prompt-and-log.md).

## The Invocation

ClaudeCaller (Report, new) spawns, per file, with no shell, the claude ToolPaths resolved, so the call runs the one the setup check judged. A node launched through Volta puts Volta's own bin first on the PATH, which can hold an older, globally installed claude; found in the build on 2026-12-15, where it was 2.1.114, which has no --safe-mode. bun run report sees the shell's PATH.

```bash
claude -p --model claude-opus-5-5 --output-format stream-json --verbose \
  --json-schema '<schema>' --system-prompt-file <outDir>/judge/system-prompt.md \
  --safe-mode --setting-sources '' --strict-mcp-config --tools '' \
  --permission-mode dontAsk --no-session-persistence
```

- The file's prompt goes on stdin. The model is judgeModel from the settings.
- The working directory is a fresh empty folder from mkdtempSync(join(tmpdir(), 'code-health-judge-')), made once per run and removed when the step ends. No CLAUDE.md, .claude folder or git repository sits above it in either place.
- The environment is the report's own. Detached, so a timeout of 5 minutes kills the group, as runProcess does.

Every flag below was run from a scratch folder with Claude Code 2.1.347 on 2026-12-15 (D8).

| Flag                      | Shuts out                                                                            |
| ------------------------- | ------------------------------------------------------------------------------------ |
| --safe-mode               | CLAUDE.md, user skills, installed plugins, hooks, custom commands and agents         |
| --setting-sources ''      | user, project and local settings: permission rules, auto mode's rules, env and model |
| --strict-mcp-config       | MCP servers from every config                                                        |
| --tools ''                | every built-in tool; the schema adds only StructuredOutput                           |
| --system-prompt-file      | Claude Code's default system prompt                                                  |
| --permission-mode dontAsk | a permission mode a managed setting would pick                                       |
| --no-session-persistence  | a transcript under the home folder                                                   |

--bare would shut out the same, but reads only ANTHROPIC_API_KEY, never the OAuth token D1 picks. --system-prompt-file is accepted by 2.1.347 though --help does not list it; CI pins that version.

## What Still Reaches The Model

The context around a 15-character system prompt, measured by the call's input tokens, Haiku, 2026-12-15:

| Run                                             | Context tokens | What the model listed                                   |
| ----------------------------------------------- | -------------- | ------------------------------------------------------- |
| Repo root, --system-prompt and --tools '' alone | 5248           | the repo's and the user's CLAUDE.md, and the rest below |
| The same plus --safe-mode                       | 1003           | auto mode's rules from user settings, and the rest      |
| The full set, scratch folder                    | 638            | the residue only                                        |
| The full set, repo root                         | 627            | the residue only                                        |

The residue is an Agent SDK identity line, the signed-in account's email, and an environment block: working directory, platform, shell, OS, model and date. Nothing in it bears on the rubric, and no flag removes it under an OAuth login (D9).

## How The Agreement Check Catches A Leak

The log records each call's context tokens: input, cache write and cache read together. For one file, rubric and model, a local run and a CI run differ only by the residue: a platform line, a temporary path, and the email block if the CI token lacks the profile scope. That is under 150 tokens.

- A leaked settings file adds hundreds: auto mode's rules alone added 365.
- A leaked CLAUDE.md adds thousands: 4600 from the repo root.
- So the acceptance check compares the two logs' context tokens per file before it blames the model for a low match rate.
- The log also holds the init line: tools, MCP servers and plugins must match between the two; apiKeySource may differ.

## Signing In

- Locally: the developer's own login. Nothing to set.
- CI: CLAUDE_CODE_OAUTH_TOKEN, from claude setup-token. With a bogus token in the environment, the full flag set tried it ahead of the keychain login and stopped: `Failed to authenticate. API Error: 401 OAuth access token is invalid.`, is_error true, exit 1. A real token is an assumption, since making one needs a browser.
- ANTHROPIC_API_KEY outranks the token, so CI sets one secret. D1's fallback swaps the secret and keeps every flag.

## Structured Output

--json-schema returns the answer as the result line's structured_output, checked 2026-12-15. The schema:

```json
{
  "type": "object",
  "additionalProperties": false,
  "required": ["findings"],
  "properties": {
    "findings": {
      "type": "array",
      "items": {
        "type": "object",
        "additionalProperties": false,
        "required": ["line", "rule", "reason", "confidence"],
        "properties": {
          "line": { "type": "integer", "minimum": 1 },
          "rule": { "enum": ["<each rule Rubric.listRules gives>"] },
          "reason": { "type": "string" },
          "confidence": { "enum": ["high", "medium", "low"] }
        }
      }
    }
  }
}
```

The rule enum holds the rubric's headings (D10). Without it, a trial named `Naming: Start every method name with a verb`, which the skill has as a bullet, not a heading.

## The Cap

judgeMaxFiles, default 30 (D11). A file with no changed lines is not judged and does not count. The rest are ordered source before test files, then most changed lines first, then by path; past the cap they are skipped and named in findings.json, priorities.md and the log.

## Calls, Retries And Failure

- The first file runs alone, so its call writes the system prompt to the prompt cache; the rest run four at a time. A second call with the 35 KB rubric read 12,236 tokens from cache and wrote none.
- A call fails on a spawn error, the timeout, a non-zero exit, is_error, or no structured_output. It is retried once.
- BranchJudge writes judge/findings.json with every file it judged, then throws if any file failed twice: `could not judge 2 of 12 files: src/a.ts (401 OAuth access token is invalid), ...` (D12). The step fails, the run exits 1, and Coding Guidelines Compliance shows as not run.
- Before any call, a missing rubric throws: `CODE_HEALTH_RUBRIC_DIR is not set; point it at the code-generation skill's folder`, or `CODE_HEALTH_RUBRIC_DIR <dir> holds no SKILL.md`.
