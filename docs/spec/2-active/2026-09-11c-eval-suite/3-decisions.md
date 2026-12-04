---
created: 2026-12-04
updated: 2026-12-05
---

# Decisions: Eval Suite

## Requirements

### D1: Fake Obsidian, or drive the real app? [resolved 2026-12-05]

Fake the Obsidian API beneath the tools, loaded from the sample vault. Ilya. Every tool and the model run for real; real-app smoke cases can follow once the fakes' gaps are known.

Real Obsidian can run under test. wdio-obsidian-service downloads a chosen Obsidian version, opens a sandboxed vault with the plugin installed, and drives it through WebdriverIO, including in GitHub CI. It is desktop only.

| Option                                 | Cost                                                                                                     |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Fakes loaded from the vault            | Fidelity: a fake that answers differently from Obsidian passes a case the app fails                      |
| Real Obsidian through WebdriverIO      | Slower, a display server in CI, utterances typed into the panel, and tool calls read back out of the app |
| Fakes, plus a few real-app smoke cases | Two harnesses to keep, though the second can stay small                                                  |

Recommended: fakes for the suite. The suite runs a case ten times to measure it, and real Obsidian makes each run slower and adds the app's own flakiness to the model's. What the fakes miss is narrower than it looks, since the vault reads go through a handful of methods. A few real-app cases can follow once the fakes' gaps are known.

The recommended boundary: everything from the engine down runs for real, the model included, and Obsidian is faked, with the fakes loaded from the sample vault on disk. The tools the model calls are ours and run unmodified in every option (FR5). What option 1 fakes is the Obsidian API those tools read through, so a tool result can only differ from the app's where the fake answers that API differently.

```mermaid
flowchart LR
    subgraph Runner["Eval Runner [Evals, new]"]
        CaseRunner["CaseRunner [Evals, new]<br/>Responsibility: runs a case N times and tallies"]
        Recording["RecordingProvider [Evals, new]<br/>Responsibility: records each tool call in order"]
        Assertions["Assertions [Evals, new]<br/>Responsibility: checks calls and the vault diff"]
        VaultLoader["SampleVaultLoader [Evals, new]<br/>Responsibility: copies the vault and applies the overlay"]
    end

    subgraph Real["Runs For Real [Tyto]"]
        Engine["EditEngine [Engine]<br/>Responsibility: runs the turn loop"]
        Tools["Tool Services [Engine]<br/>Responsibility: search, read, edit, dates, skills"]
        Prompt["System Prompt [Model]<br/>Responsibility: what the model is told"]
        Mistral["MistralProvider [Model]<br/>Responsibility: calls the real model"]
    end

    subgraph Faked["Obsidian, Faked [testUtils]"]
        Vault["FakeVault [testUtils]<br/>Responsibility: notes, folders, tags, metadata"]
        Editor["FakeEditor And FakeWorkspace [testUtils]<br/>Responsibility: the open note and the edits to it"]
        Commands["FakeCommandRegistry [testUtils]<br/>Responsibility: commands and their effects"]
        Answers["Scripted Answers [Evals, new]<br/>Responsibility: replies to ask_user and choose_note"]
    end

    SampleVault["Sample Vault [Evals, new]<br/>Responsibility: invented notes on disk"]
    MistralAPI["Mistral API [Mistral]"]

    CaseRunner --> VaultLoader
    CaseRunner --> Engine
    CaseRunner --> Assertions
    VaultLoader --> SampleVault
    VaultLoader --> Vault
    Engine --> Prompt
    Engine --> Recording
    Recording --> Mistral
    Mistral --> MistralAPI
    Engine --> Tools
    Engine --> Answers
    Tools --> Vault
    Tools --> Editor
    Tools --> Commands
    Assertions --> Recording
    Assertions --> Vault
```

Arrows: uses-relationship (client to supplier).

Outside the boundary: the panel, recording and transcription, settings, and the plugin's load and unload. Each is unit-tested, and none decides what the model chooses.

The risk this boundary carries is fidelity. A fake that answers a glob, a grep or a tag lookup differently from Obsidian makes a case pass here and fail in the app, so the fakes the vault loads into need checks of their own against Obsidian's behaviour.

### D2: How are run_command's effects faked? [resolved 2026-12-05]

Each case declares what its command did, such as opening or creating a named note, and the fake does exactly that. Ilya: running a command is a corner case, so a case that depends on another plugin's own logic waits for real-app smoke cases.

Commands are Obsidian's or another plugin's, such as the daily note or open-or-create-file. With fakes, a case that runs one gets whatever effect the fake gives it: open a note, create one, or nothing. The design picks how a case declares the effect, or whether command cases wait for real Obsidian.

### D3: Who writes the sample vault, and how big is it? [resolved 2026-12-05]

By hand. Ilya. Around 50 to 100 invented notes: enough journal weeks, projects and tags that a search has to choose.

By hand, or generated by a script from a seed so it can grow. Large enough that a search has to choose and a week of journal notes exists to summarise, small enough that reading it does not dominate the cost.

### D4: Which model is pinned? [resolved 2026-12-05]

mistral-medium-latest, for now. Ilya. It is also the settings default, so the suite tests what a new user gets.

The edit model the settings default to, or the one most users pick. Moving the pin is then a deliberate change with a dated result either side.

### Assumptions

- anEngine wires the turn the way EngineFactory does. Checked 2026-12-05 and false: it defaults noteOpener to null, never passes the maxTurnSteps read, and takes search-disabled harness tools from noHarness(). Resolved by D5: the runner builds through EngineFactory itself.
- Today's date needs one seam in src: src/model/prompt/index.ts calls DateMessage.build(Today.of()) with no way to pass a date, and DateToolService takes its default clock wherever it is built. Confirmed; D6 is the seam. It is one appended constructor parameter, two one-line methods and one defaulted field, so it lands as the suite's first commit rather than as a change of its own.
- Running by hand is often enough: whoever changes the prompt or a tool description runs the suite before releasing. If a judgement regression ships because nobody ran it, add a pull request trigger on the prompt paths.

## Design

### D8: Does every case get the daily-notes command? [resolved 2026-12-05]

Yes, configured as a real vault configures it. Ilya. The sample vault carries Obsidian's own .obsidian/daily-notes.json, and every case gets the daily-notes command the settings already allow, so every prompt carries the command section a user sees. Its effect comes from that file and the pinned date rather than from the case: the one command every vault has, so D2's per-case declaration covers the rest.

### D9: May the suite add yaml and diff as devDependencies? [resolved 2026-12-05]

Yes, both. Ilya.

yaml parses frontmatter the way a real YAML parser does, which a hand-rolled subset would not, and it reads the case files. diff builds the patch a failing case prints. Neither reaches the bundle. The daily note's date format needs neither moment nor any other addition: date-fns, already a dependency, renders it (D8).

### D5: Which wiring does the runner build? [resolved 2026-12-05]

EngineFactory, over a FakeApp and a PluginScope. Design session, from the first requirements assumption, which the code proved false. Building from anEngine would test a turn the plugin never runs: no NoteOpener, no step budget from settings, search off.

### D6: Where does the date seam go? [resolved 2026-12-05]

In the clock DateToolService already holds: EngineFactory passes it, HarnessToolsService exposes today(), and ModelService puts it on ModelRequest. Design session. Rejected: vi.setSystemTime, which one process shares across concurrent cases, and a second nowFn threaded through TurnRunnerFactory and ModelService. Detail in [5-design-date-seam.md](5-design-date-seam.md).

### D7: What records the tool calls? [resolved 2026-12-05]

The session history, read after the turn, replacing D1's RecordingProvider. Design session. The history pairs every call with the result the model read, refusals and a turn-ending answer included, where a provider wrapper sees a result only in the next request and never sees the last one.

### Assumptions

- `require('obsidian')` works from Obsidian's developer console, which the fixture snippet uses to call getAllTags. If not, the snippet records cache.tags and cache.frontmatter instead, and the fixture test compares those halves separately.
- A failed run's transcript is close enough to the panel's copy to investigate from. Its steps, history and prompt parts are the shipped records; its panel entries are rebuilt by PanelRecorder from the same callbacks, so a warning or retarget line may read differently from the panel. If one misleads, PanelRecorder takes the panel's reducer instead.
- Obsidian splits a frontmatter tag string on whitespace as well as commas. The recorded fixture settles it: if it splits on commas only, one parser rule and its test change.
- Obsidian merges a vault write into an editor holding unsaved edits, and the fake leaves such an editor unchanged. Only the stale-editor case reaches that state, and only if the model writes through the vault; if its runs fail there, the merge is the first thing to check.
- MistralProvider's failure message carries the status as `API responded <status>`, which RetryingChatProvider matches. If the wording changes, rate limits stop being retried and show as errors rather than as model failures.
- OpenedNoteWait is the only class a run reaches that uses window. If another appears, the node-environment shim grows or the suite moves to happy-dom, whose fetch has to be checked against api.mistral.ai first.
