---
created: 2026-12-05
updated: 2026-12-05
---

# Design: One Eval Run

## Goal

A command, `bun run evals`, runs each case's utterance through the shipped engine and the real Mistral model over a sample vault held in the Obsidian fakes, several times per case, and checks the tool calls and the vault diff. Inside src the only behaviour change is a clock seam for the prompt's date (see [3-date-seam.md](3-date-seam.md)).

## Behaviour Change

| Concern             | Today                                 | New                                                                          |
| ------------------- | ------------------------------------- | ---------------------------------------------------------------------------- |
| Judgement check     | A hand test on whatever vault is open | `bun run evals`, started by hand on a laptop or from Actions                 |
| Engine under test   | EngineFactory in the plugin only      | The same EngineFactory, over a FakeApp loaded from evals/vault               |
| Tool calls recorded | Nowhere outside the panel transcript  | Read from the session history after each run, each call with its result      |
| Report              | None                                  | Failing case printed with its issue and broken assertions, linking its logs  |
| Results kept        | None                                  | A folder per run: tallies, issues, broken assertions, failed runs' logs      |
| Unit suite          | 118 files, offline                    | Unchanged, plus offline tests for the fakes and the runner                   |
| Prompt date         | Read from the system clock, no seam   | Read from the clock DateToolService holds, which EngineFactory can be handed |

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant Suite as suite.eval.ts [Evals, new]
    participant Runner as CaseRunner [Evals, new]
    participant Driver as TurnDriver [Evals, new]
    participant App as FakeApp [Evals, new]
    participant Factory as EngineFactory [Wiring]
    participant Engine as EditEngine [Engine]
    participant Provider as RetryingChatProvider [Evals, new]
    participant Mistral as MistralProvider [Model]
    participant Checker as CaseChecker [Evals, new]

    Suite->>Runner: runCase
    Note over Suite: one concurrent test per case file, skipped without MISTRAL_API_KEY

    alt "Today: no eval run exists"
        Note over Suite,Checker: a person types an utterance into the panel on their own vault
    else "New: one case"
        loop "each of the case's runs"
            Runner->>Driver: drive
            Driver->>App: forCase
            Note over App: fresh FakeVault from the snapshot plus overlay, target open and in front
            Driver->>Factory: build
            Note over Factory: constructed with the case's pinned instant as nowFn
            Driver->>Engine: processUtterance
            loop "each turn step"
                Engine->>Provider: complete
                Provider->>Mistral: complete
                Mistral-->>Provider: Outcome of ChatTurn
                Note over Provider: a 429 or 5xx is retried on a back-off, then relayed
                Note over Engine: real tools run against FakeApp, ScriptedAnswerer answers choose_note and ask_user
            end
            Engine-->>Driver: TurnResult
            Driver->>App: saveOpenEditors
            Driver-->>Runner: RunRecord
            Runner->>Checker: check
            alt "run passed"
                Checker-->>Runner: RunPassed
            else "run failed"
                Checker-->>Runner: RunFailed with checked assertions
            else "provider failed"
                Note over Checker: TurnEndingKind Failed is an error, not a model failure
                Checker-->>Runner: RunErrored
            end
        end
        Runner-->>Suite: CaseTally
        alt "pass rate met"
            Note over Suite: test passes
        else "pass rate missed or too many errors"
            Note over Suite: writes the failed runs' logs, then fails with FailureReport text
        end
    end
    Note over Suite: afterAll writes results.json
```

## Where The Code Lives

The runner is test infrastructure, so it lives in src/testUtils/evals beside the fakes it drives. testUtils is the package already exempt from the construction rule (docs/developer/architecture/1-overview.md), which the runner needs: it builds EngineFactory, SessionRepository and TranscriptRepository directly. Nothing in src imports it, so the bundle never contains it.

The data lives outside src, at the repo root:

- evals/vault - the sample vault, one Markdown file per note
- evals/modified.yaml - each note's modification time, since git keeps none
- evals/obsidian-tags.json - each note's tags as Obsidian reported them, the fidelity fixture
- evals/cases/<group>/<id>.yaml - one file per case, one folder per group
- evals/results/ - gitignored, written by each run

A separate config, vite.evals.config.mts, includes only `src/testUtils/evals/**/*.eval.ts`, so `bun run test` never matches an eval file (NFR1). It uses the node environment, so the provider's fetch is Node's, and a setup file aliases `window` to `globalThis` for OpenedNoteWait's timers.

## Why The Runner Builds Through EngineFactory

anEngine (testUtils) does not wire the turn as EngineFactory (Wiring) does. It defaults noteOpener to null, never passes the maxTurnSteps read, and takes its HarnessToolsService from noHarness(), which has search off and no TargetNoteWriter. So the runner builds a PluginScope over FakeApp and calls EngineFactory.build, which is the shipped wiring by construction (D5).

## How A Run Reads What The Model Did

After the turn, TurnDriver reads SessionRepository.chatHistory(): each assistant message's tool calls, paired by call id with the tool message that answered it. That is exactly what the model read back, refusals included, and a turn-ending answer_from_search has its result there too. TranscriptRepository.recordedSteps() gives the turn-step count (D7).

## Out Of Scope

- anEngine and its test callers: unchanged.
- Multi-utterance cases. A case is one turn.
- Extra open tabs beyond the target. The target is open and in front; nothing else is.
- Real-app smoke cases, which D1 defers.

## References

- [2-requirements.md](../2-requirements.md), [decisions/1-index.md](../decisions/1-index.md)
- [2-fakes.md](fakes/2-fakes.md) - tags, frontmatter, editors and commands in the fakes
- [3-interfaces.md](fakes/3-interfaces.md), [2-interfaces-runner.md](runner/2-interfaces-runner.md) and [3-interfaces-checks.md](runner/3-interfaces-checks.md) - every new signature
- [2-case-format.md](cases/2-case-format.md) , [3-sample-vault.md](cases/3-sample-vault.md) and [4-seed-cases.md](cases/4-seed-cases.md) - case format, vault outline, seed cases
- [4-ci.md](4-ci.md) - scripts, config and the workflow
- src/wiring/engine-factory.ts:45 - EngineFactory, built by TurnDriver
- src/wiring/session-controller.ts:98 - retargetActiveEngine, which TurnDriver mirrors on file-open
- src/session/turn-askers-service.ts:27 - the open-mode choice ScriptedAnswerer copies
- src/engine/turn/tool-call-executor.ts:43 - where every call and result enters the history
