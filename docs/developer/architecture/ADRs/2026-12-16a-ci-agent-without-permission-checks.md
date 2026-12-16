# ADR 1: The CI Agent Runs Without Permission Checks

The Build issue agent runs Claude Code with its permission checks off, and relies on what surrounds the run to bound it.

- Status: accepted
- Date: 2026-12-16
- Workflow: .github/workflows/build-issue.yml

## Context

The Build issue workflow runs Claude Code through anthropics/claude-code-action on an issue the lead labels Build. It takes the issue through the sdd skill, from requirements to a reviewed build, on a branch and a draft pull request.

The action runs Claude in auto mode by default. Auto mode ignores allow rules for package-manager commands, because `bun run` and `bun add` run whatever the branch's package.json names. A safety review decides those calls instead, and in practice it denied them.

The first run showed the cost. The agent could not run `bun run verify`, the gate every build must pass, and could not add the dependency its design called for. Wrapper scripts allowed by path got the gate through, but only by working around the rule, and each new command needed another wrapper.

Locally, a person approves each command the agent wants to run. In CI no one is there to approve, so a command auto mode will not pass simply fails.

## Decision

Run the agent with `--permission-mode bypassPermissions`, so it can do in CI what it can do on a laptop: run any script, install packages, use git and gh.

Also set the action's `restrict_untrusted_prs` to false. The action treats a pull request whose author lacks write access as untrusted, and every bot counts as one, so a run resumed on the agent's own pull request got a deny list covering bun, node, npm and every shell. Deny rules hold even with checks off, so bypassPermissions alone left the gate blocked.

The run is bounded by what surrounds it rather than by per-command checks:

- Only the lead starts or resumes a run: the job checks the actor is the repo owner, and the action checks write access.
- The agent reads only the lead's comments and its own. Anyone can comment on a public repo, and those comments are a route for prompt injection.
- A ruleset, Protect main, blocks direct updates, deletion and force-pushes to main for everyone but repository admins. The agent works on its own branch and cannot reach main.
- The Mistral key lives in the CI environment, which this job does not declare. The evals stay with the Evals workflow, which a separate job dispatches at most once per build.
- Deny rules still hold with checks off: `bun run evals`, `gh workflow` and `gh pr merge` stay blocked.
- A resumed run only starts on a pull request `claude[bot]` opened, so turning off the untrusted pull request rule never applies it to someone else's code.

## Options Considered

| Option                               | Why not                                                                                   |
| ------------------------------------ | ----------------------------------------------------------------------------------------- |
| Auto mode with allow rules           | Allow rules for package-manager commands are ignored, so the gate and installs are denied |
| Auto mode with wrapper scripts       | No safer than the command it wraps, and every new command needs another wrapper           |
| acceptEdits with a strict allow list | Every command must be listed in advance, and an unlisted one fails the run                |
| The lead installs every dependency   | Stops the run for a step the agent can take, which defeats running it in CI               |

## Consequences

- The agent can run the gate, the tests and `bun add` without stopping, so a build finishes in one run.
- Code the branch runs, including a dependency the agent adds, runs with the job's tokens: the Claude OAuth token and the GitHub App token. That matches `bun install` on a laptop, except that the runner is discarded after each run.
- A dependency the agent adds is named, with its version, in the pull request's body, so the lead reviews it there.
- Safety now rests on the trigger, the ruleset and the environment split. Loosening any of them, such as letting others trigger a run or giving the job the CI environment, reopens what this decision closed.
