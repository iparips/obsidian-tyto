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

## Where Things Are

- [docs/developer/architecture/1-overview.md](docs/developer/architecture/1-overview.md) - the architecture docs, indexed, and the rules that hold across packages
- [docs/developer/architecture/2-vocabulary.md](docs/developer/architecture/2-vocabulary.md) - read before naming anything a turn, a turn step or a progress line; the three are easily confused
- [CONTRIBUTING.md](CONTRIBUTING.md) - setup for a person, and the index of docs/developer: building, releasing, evals, manual testing
- [docs/developer/evals/1-index.md](docs/developer/evals/1-index.md) - how the eval suite drives the real model, and how to investigate a failed case
- [README.md](README.md) - installing, a first turn, the risks and what leaves the vault
- [docs/user/1-index.md](docs/user/1-index.md) - the user guide: using it, settings, limits and privacy, troubleshooting

## Skill Inputs

Values a skill resolves rather than hardcodes. A row here beats the same row in
the user-level AGENTS.md, since this repo is the thing being described.

| Skill       | Variable                  | Value                            |
| ----------- | ------------------------- | -------------------------------- |
| sdd         | work_dir                  | docs/spec                        |
| sdd         | sdd.work_lifecycle_stages | 1-upcoming, 2-active, 3-archived |
| code-review | repo_review_rules         | AGENTS.md § Code Review          |

No categories row, so a spec folder sits directly under a stage. Read a spec
before changing behaviour it describes, and update it when the behaviour moves.

The sdd skill owns how a spec folder is named, and every folder here follows it:
`YYYY-MM-DD-<slug>`, dated from when the work started. The archive once held
numbered folders instead. Their dates were recovered from git, so the numbers
are gone and nothing is exempt.

Where several specs share a start date, their letters run in the order the work
shipped, which is the order the old numbers recorded.

## Code Conventions

The code-generation and code-unit-tests skills own the general rules: size
limits, naming, blocks and state, test shape. This file holds only what is
specific to this repo.

- A repository is any holder of state across calls, and its package states
  the scope. Everything under engine/turn/repositories dies with the turn;
  the session-scoped PathsReturnedByVaultRepository lives in TurnOpener.
- Anything about commands carries the Obsidian prefix once it leaves
  commands/. A value read by both the model and the panel has
  descriptionForModel and descriptionForUser.

## Package Layout

[docs/developer/architecture/1-overview.md](docs/developer/architecture/1-overview.md) owns it:
what each package holds and which way dependencies run.
The layout within a package sits in the subsystem file that governs it, so
engine's folders are in 4-the-turn.md. Read the overview before adding a file.

Three rules from it are worth stating here, because all three are checkable by
reading a path and all three are easy to break by accident.

- A file may construct a class from another package only if its path starts with
  src/wiring. Everything else codes against what the package already exposes.
- Nothing outside a views/ folder imports Preact.
- Code outside a package imports from its index.ts, a model by its file path, and a
  views folder through views/index.ts. Lint fails any other path into a package.

## Tests

- Vitest, in a tests/ folder beside the code under test. Vitest matches on
  filename, not directory, so the folder needs no configuration.
- Use the helpers in src/testUtils rather than writing new fakes.

## Build

```bash
bun run test      # unit suite
bun run verify    # typecheck, tests with the coverage gate, lint, fallow, format, then bundle for development
bun run test:coverage # the unit suite, failing on any coverage finding the report would list
bun run lint:fallow   # unused code, complexity, duplication and security, after test:coverage
bun run build     # the release bundle, minified
bun run build:dev # the same bundle unminified, which is what verify runs
bun run report    # coverage, fallow, the lint and the health page, into reports/
```

`build` is the bundle alone because the community directory's scan calls it to
rebuild from source and compare against the released main.js. It minifies,
which is about half the size; `build:dev` does not, so a stack trace from an
installed build still names its functions.
`./install` and `verify` both use the development one.

`verify` is the one to run by hand, and two things are worth knowing about it:

- It runs prettier over the whole repo, so it reformats files unrelated to your
  change. Keep that reformatting and commit it on its own, as a whitespace
  commit separate from the change you were making.
- It writes main.js at the repo root. That file is generated, not source.

## Review Tooling

- Gate: `bun run verify`, which a build passes before it is handed to its review
- Health report: `bun run report`, into reports/
- Branch report: `bun run report:branch`, the same narrowed to the branch's changes against origin/main, with the judge

## Code Review

The rules a review of a change here applies, on top of the user's code and test guidelines. A build clears them before it hands over to its review.

- `bun run report:branch` on the final tree leaves reports/priorities.md listing no file. Its judge findings are a model's: one rejected against the code, with evidence, counts as cleared.
- No suppression lands without the user's decision, per No Suppression Without The User's Decision below.
- A fix meets the rule's intent, not only its count. A function split into parts always called together, or a body moved to a helper with one caller, works around a limit rather than fixing it.

### No Suppression Without The User's Decision

lint and verify fail on every ESLint, fallow and coverage finding in src. Never get a finding past them with a suppression Ilya has not approved.

- A suppression is any of: an eslint-disable comment, a fallow-ignore comment, a v8 ignore comment, or a config change that raises a limit, turns a rule off or excludes a file.
- Fix the finding instead. Where no genuine fix exists, stop and ask, or record a decision in the spec's decisions file and leave it open.
- A suppression lands only where a decision Ilya answered explicitly names its site. A decision taken by default does not count.
- The comment states the reason that decision gives, and the build review lists every suppression the branch adds against its decision.

## Evals

Never run the eval suite locally. Run it only through the Evals workflow in GitHub Actions, so every run leaves a record there.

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

The fixture began as release 3's prompt and gained the earlier-turns statement
in 2026-12-09f-forgetting-earlier-turns.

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
