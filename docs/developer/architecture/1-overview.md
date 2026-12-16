# Architecture Overview

Entry point for the architecture docs, and the home of the rules that hold
across packages: which way dependencies run, who may construct, and how big a
folder gets.

One file per subsystem, each holding a diagram and the boundaries a reader
cannot grep. Detail that src states plainly is left to src.

- [2-vocabulary.md](2-vocabulary.md) - turn, turn step and progress line, the entry kinds, and the words this codebase settles on
- [3-capture.md](3-capture.md) - the microphone, and getting an utterance transcribed
- [4-the-turn.md](4-the-turn.md) - the agent loop, how a turn ends, and how it parks on a person
- [5-asking-the-model.md](5-asking-the-model.md) - what one model call is made of, and the order the messages go in
- [6-reaching-a-note.md](6-reaching-a-note.md) - finding the note a turn writes to, and writing to it
- [7-the-panel.md](7-the-panel.md) - the two records a turn leaves, and what builds the sidebar
- [ADRs/2026-12-16a-ci-agent-without-permission-checks.md](ADRs/2026-12-16a-ci-agent-without-permission-checks.md) - why the CI agent runs with Claude Code's permission checks off, and what bounds it instead
- [ADRs/2026-12-16b-guarding-search-patterns.md](ADRs/2026-12-16b-guarding-search-patterns.md) - why search checks a pattern's shape before running it, rather than switching regex engine

Read 2-vocabulary before naming anything a turn, a turn step or a progress
line. The three nest, and the middle one never reaches the screen.

## Packages

| Package   | Owns                                                                                                      | Depends on                                        |
| --------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| shared    | Outcome, the result type every package returns, and reading an instruction file through the vault's cache | nothing                                           |
| recorder  | The microphone: one utterance per start-stop cycle                                                        | shared                                            |
| model     | Talking to the model: prompt assembly, the history a request sends, and API access                        | agents, commands, shared, skills                  |
| skills    | Skill discovery and reading from the vault                                                                | shared                                            |
| agents    | AGENTS.md discovery and the instruction chain                                                             | shared                                            |
| search    | Reading, globbing and grepping notes                                                                      | shared                                            |
| commands  | The Obsidian commands the plugin registers                                                                | shared                                            |
| engine    | The agent loop and note editing                                                                           | agents, commands, model, search, shared, skills   |
| session   | The Obsidian sidebar: Preact views and panel state                                                        | agents, engine, model, recorder, settings, shared |
| settings  | Settings storage and its settings tab                                                                     | commands                                          |
| wiring    | Construction knowledge: how the packages fit together                                                     | every package                                     |
| testUtils | Fakes and builders. Test-only, never imported by src                                                      | any                                               |

```mermaid
flowchart LR
    Wiring["wiring [Wiring]<br/>Responsibility: owns how the packages fit together"]
    Session["session [Session]<br/>Responsibility: owns the sidebar and the transcript"]
    Engine["engine [Engine]<br/>Responsibility: owns the agent loop, note edits and the session's state"]
    Recorder["recorder [Recorder]<br/>Responsibility: owns the microphone"]
    Model["model [Model]<br/>Responsibility: owns prompt assembly, the history a request sends, and API access"]
    Skills["skills [Skills]<br/>Responsibility: owns skill discovery"]
    Agents["agents [Agents]<br/>Responsibility: owns the AGENTS.md chain"]
    Search["search [Search]<br/>Responsibility: owns reading and searching notes"]
    Commands["commands [Commands]<br/>Responsibility: owns the allowed Obsidian commands"]
    Settings["settings [Settings]<br/>Responsibility: owns stored settings and the settings tab"]
    Shared["shared [Shared]<br/>Responsibility: owns Outcome, the result type every package returns, and reading an instruction file through the vault's cache"]

    Wiring --> Session
    Wiring --> Engine
    Wiring --> Recorder
    Wiring --> Model
    Wiring --> Settings
    Session --> Recorder
    Session --> Engine
    Session --> Model
    Session --> Agents
    Session --> Settings
    Session --> Shared
    Engine --> Model
    Engine --> Skills
    Engine --> Agents
    Engine --> Search
    Engine --> Commands
    Engine --> Shared
    Model --> Skills
    Model --> Agents
    Model --> Commands
    Model --> Shared
    Recorder --> Shared
    Skills --> Shared
    Agents --> Shared
    Search --> Shared
    Commands --> Shared
    Settings --> Commands
```

Arrows: uses-relationship (client to supplier).

## The Dependency Rule

Dependencies point one way: session to engine, engine to model and the vault
readers, and each down towards shared. Wiring is the exception by design, since
construction knowledge has to reach every package.

A package needing a type from one above it means the type belongs lower down,
not that the arrow should reverse. No cycle is open. The two there were closed
that way, in 2026-12-10-closing-the-package-cycles.

- Model and engine. Model read NoteDetails and TurnEndingKind out of engine.
  Both moved into model, which engine already used.
- Engine and session. Engine named SessionRepository and TranscriptRepository.
  SessionRepository moved into engine, and the transcript split by direction:
  engine declares TranscriptWriter, which session's TranscriptRepository
  implements.

## Who May Construct

A file may construct a class from another package only if its path starts with
src/wiring. Everything else codes against what its own package already exposes.

The rule is positional, so it is checkable by reading a path. An exemption
naming one class is not.

The same reasoning gives the second positional rule: nothing outside a views
folder imports Preact. A reader who wants the UI opens views; a reader who wants
the logic knows the rest of the package is free of it.

testUtils is the one exception left open. It constructs across every
boundary and is test-only, so it is either exempt or a second wiring package.
That is undecided.

## Entering A Package

Code outside a package imports from the package's index.ts, which holds
re-exports only and lists what other packages use. Within a package, imports
stay direct, and nothing imports its own package's index.

- A models folder has no index. Code anywhere imports a model by its file path.
- A views folder that main.ts or wiring reads has an index of its own, and the
  package index does not re-export it. Importing the package then never loads
  Preact.
- shared's index exports VaultFiles, and its models are imported by path, as
  any models folder's are. testUtils has no index: tests import it by path, and
  its own imports are not checked, except the eval harness under
  src/testUtils/evals. The harness is source, so it enters packages through
  their index.
- A subfolder that other packages reach has an index too. The package index
  re-exports it, naming every name, so the package's index alone shows what the
  package offers.

The no-restricted-imports block in eslint.config.mjs enforces this by reading
the import's path, as Who May Construct is checked by reading a file's.

To expose a class, add it to its folder's index and to each index above it. tsc
fails on a name an index lists that its folder does not export.

## Three Kinds Of Package

| Kind    | Owns                   | May construct across packages | Named after       |
| ------- | ---------------------- | ----------------------------- | ----------------- |
| Wiring  | Construction knowledge | Yes, every package            | Its job           |
| Service | Behaviour, one entry   | No                            | Its entry service |
| Value   | Types, no behaviour    | No                            | The concept       |

A value package holds values only. A repository accumulates state and changes
it, so it sits beside the services that use it however small it is. The test is
a mutable collection surviving across calls, not the presence of methods.

Files group by concept rather than by kind, and a value object sits beside the
service that reads it. Views are the one exception: views holds the Preact
components, views/history the history list's, views/hooks the subscription
hooks, and views/obsidian what extends an Obsidian class rather than rendering
Preact.

A smaller package adds models, views and tests only when there is enough to
fill each.

## Size

The limit is 10 files per folder, counting the package root as a folder of its
own. Tests count against their own folder and are exempt. An index.ts is exempt
too: it lists the folder rather than adding to it.

No count is written down here. A count is stale on the next merge and nothing
tells the reader it has gone wrong. A reader who wants one runs ls.
