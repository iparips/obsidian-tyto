---
created: 2026-12-15
updated: 2026-12-15
---

# Decisions: Code

## D6.4: Is buildTurnFactory's length suppressed? [taken by default]

EngineFactory.buildTurnFactory builds a TurnRunnerFactory, whose constructor takes twelve parts. Sub-spec 2's E3 kept that constructor wide, with a suppression, since it holds every session-scoped part a turn is built from. After W3 the method takes four parameters but still runs past 20 lines, one argument a line.

Scenario: a reader wants to know where the turn's ToolDispatcherFactory gets its note writer.

- Suppress: the whole TurnRunnerFactory construction reads in one method, every shared part, the target note, the writer, the skills and the harness tools, built at its top and used below.
- Split: buildTurnOpener(targetNote, skills, harness) and buildToolDispatcherFactory(sessions, targetNote, skills, writer, harness, progress) each build one part. The second takes six parameters, so max-params fires instead, and the shared parts are passed down rather than read in one place.
- A per-session builder holding the shared parts as fields: a class whose constructor takes the six per-session inputs, built once per engine, its methods each building one part.

| Option              | Cost                                                                        |
| ------------------- | --------------------------------------------------------------------------- |
| Suppress            | One comment, in G4                                                          |
| Split               | Trades a length finding for a max-params one; the parts travel as arguments |
| Per-session builder | A new class past max-params itself, forwarding to the same constructors     |

Recommend suppressing, with the reason: one argument per part TurnRunnerFactory takes, which E3 keeps wide.

Taken by default on 2026-12-15, unanswered when G4 needed it: G4 suppresses it.

## D6.5: How does main.ts get its tests? [taken by default]

main.ts has 0 percent of its lines covered, so the coverage gate fails it. TytoPlugin extends Obsidian's Plugin, which the obsidian mock declares as an empty class. The parent's acceptance criteria check the loaded plugin by hand.

Scenario: a later change drops the command callback's openSession call.

- A recording Plugin mock: the mock's Plugin stores what onload registers, and src/tests/main.test.ts calls each callback. The test fails.
- Ignore the file for coverage: a `v8 ignore file` comment saying the acceptance criteria cover it. Nothing fails until someone clicks the command in Obsidian.

| Option                | Cost                                                                                    |
| --------------------- | --------------------------------------------------------------------------------------- |
| Recording Plugin mock | The mock grows by eight methods and their records; FakeSessionWorkspace gains `on`      |
| Ignore the file       | The composition root stays untested, and the parent's coverage rule is set aside for it |

The requirements fix a coverage finding by adding unit tests, and the parent's assumptions name main.ts as a file whose tests come first.

Recommend the recording mock, per [../06-main.md](../06-main.md).

Taken by default on 2026-12-15, unanswered when W7 needed it: W7 built the recording mock.
