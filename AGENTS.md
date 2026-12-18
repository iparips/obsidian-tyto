# Working On This Repo With An Agent

Tyto is an Obsidian-native model harness for editing notes by voice. It gives a
model the tools to read the vault, run Obsidian commands and write to a note,
and runs a turn per spoken utterance: one instruction, a loop of model calls,
and the edits that loop applies to the note the turn is targeting.

## Branching

Work on `main`. Do not create a feature branch or a git worktree by default.

Both are fine when Ilya asks for one. A request for a worktree, a branch or a PR
is the answer, not something to confirm: take it and go.

Commit directly to `main` as you go. Ilya chooses the grouping and the message,
so leave finished work in the tree and say what is ready to commit rather than
committing unasked.

Never push, force-push, or merge without being asked.

### In CI

The Build issue workflow (.github/workflows/build-issue.yml) runs an agent on an issue when Ilya labels it Build. There the local rules above flip: work on the branch the run created, commit as you go, push it, and open a pull request against `main`. Never push to `main` and never merge.

The agent takes the issue through the sdd skill, and its stops and handovers change shape in CI:

- A stop for decisions ends the run. The agent pushes, comments on its draft pull request tagging Ilya with the decisions file and numbers, and an @claude reply there starts the next run on the same branch.
- A handover to the next stage carries on in the same run. It still writes the stage's prompt file and commits the spec folder, but starts no new session: CI has no terminal tabs.
- Reviewers run in subagents, the build review included.
- An @claude comment that only asks for specific fixes is not a spec stage. The agent makes them, passes the gate, pushes and replies, without the sdd skill.

## Where Things Are

- [docs/developer/architecture/1-overview.md](docs/developer/architecture/1-overview.md) - the architecture docs, indexed, and the rules that hold across packages
- [docs/developer/architecture/2-vocabulary.md](docs/developer/architecture/2-vocabulary.md) - read before naming anything a turn, a turn step or a progress line; the three are easily confused
- [CONTRIBUTING.md](CONTRIBUTING.md) - setup, the repo's code, test and review rules, and the index of docs/developer: building, releasing, evals, manual testing
- [docs/developer/evals/1-index.md](docs/developer/evals/1-index.md) - how the eval suite drives the real model, and how to investigate a failed case
- [README.md](README.md) - installing, a first turn, the risks and what leaves the vault
- [docs/user/1-index.md](docs/user/1-index.md) - the user guide: using it, settings, limits and privacy, troubleshooting

## Skill Inputs

Values a skill resolves rather than hardcodes. A row here beats the same row in
the user-level AGENTS.md, since this repo is the thing being described.

| Skill            | Variable                  | Value                            |
| ---------------- | ------------------------- | -------------------------------- |
| sdd              | work_dir                  | docs/spec                        |
| sdd              | sdd.work_lifecycle_stages | 1-ideas, 2-active, 3-archived    |
| sdd              | issues.fetch_command      | gh issue view <key> --comments   |
| sdd, code-review | repo_review_rules         | CONTRIBUTING.md § Code Review    |
| adr              | adr_dir                   | docs/developer/architecture/ADRs |

No categories row, so a spec folder sits directly under a stage. Read a spec
before changing behaviour it describes, and update it when the behaviour moves.

The sdd skill owns how a spec folder is named, and every folder here follows it:
`YYYY-MM-DD-<slug>`, dated from when the work started. The archive once held
numbered folders instead. Their dates were recovered from git, so the numbers
are gone and nothing is exempt.

Where several specs share a start date, their letters run in the order the work
shipped, which is the order the old numbers recorded.

## Code Rules

Before writing or reviewing code, read [CONTRIBUTING.md](CONTRIBUTING.md) § Code Conventions, Package Layout, Tests and Code Review. They are this repo's rules for any contributor, an agent included.

## Build

[docs/developer/1-building-and-installing.md](docs/developer/1-building-and-installing.md) holds every build command. `bun run verify` is the one to run by hand; it reformats the whole repo, and that page says how to commit the result.

## Review Tooling

- Gate: `bun run verify`, which a build passes before it is handed to its review
- Health report: `bun run report`, into reports/
- Branch report: `bun run report:branch`, the same narrowed to the branch's changes against origin/main

## Evals

Never run the eval suite yourself, on a laptop or in CI. Ilya runs it through the Evals workflow in GitHub Actions, so every run is paid for on purpose and leaves a record there.

The CI agent may ask for one eval run per Build issue run, through the run_evals field of its result, and the workflow dispatches it. Ask only when all of these hold:

- `bun run verify` passes on the final commit
- the self-review is done and its findings fixed
- the change can alter what the model does: the system prompt, a tool's schema or result, or the turn loop

Name the cases the change can affect in eval_cases rather than running the whole suite. A change to docs, tests, build tooling or UI alone never asks.

## Prompt Changes Are Behaviour Changes

The system prompt is assembled in src/model/prompt/system-prompt.ts from the
sections beside it. Editing any of them changes what the model does, and the
unit tests cannot catch a regression in judgement. Test a prompt change against
a real vault and a real API key.

One prompt rule is load-bearing: a vault with no commands, no search and no
skills must produce the fixture's prompt byte for byte. That one is guarded by a
fixture, so the suite does catch it:

```
src/model/prompt/tests/fixtures/release-3-prompt.txt
```

The fixture began as release 3's prompt, gained the earlier-turns statement
in 2026-12-09f-forgetting-earlier-turns, and gained the search-off rules in
2026-12-18-saying-search-is-off.

A change that moves prompt text between files should leave that test green. A
change that alters what the model is told will not, and the fixture is then the
thing to re-record deliberately rather than to work around.

## Skill Files Are Untrusted

Vault skills are user content that reaches the model as instructions. A skill
cannot widen what the plugin can do: tools come from TOOL_SCHEMAS, and a skill
naming anything outside that list finds nothing to call. Keep it that way.

Never let a skill file name a tool, an API endpoint, or a path outside the vault
that the plugin then acts on.

## Never Commit A Session Transcript

This is a public repository and the vault it is developed against is a personal
one. A panel transcript is a verbatim copy of real notes: names of real people,
medical and financial errands, reference numbers. Four such files were committed
and pushed before anyone noticed, and removing them meant rewriting history.

Never commit a transcript, a session log, or a pasted note body. That holds
however useful the evidence is, and whatever a spec's prompt asks for.

Where a defect needs evidence, write down the behaviour rather than the content:
the tool calls, what each returned, and the shape of the note. Where an example
needs a name, invent one. `docs/spec/3-archived/2026-09-18a-searching-for-a-misheard-name`
is the worked example - it turns on a misheard name and uses Jon and John, which
carry the homophone without carrying anyone real.
