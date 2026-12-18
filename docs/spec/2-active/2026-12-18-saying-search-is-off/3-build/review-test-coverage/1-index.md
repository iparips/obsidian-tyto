---
created: 2026-12-18
updated: 2026-12-18
---

# Test Coverage: Saying Search Is Off

Every branch the build adds has a test, bar one guard case in SettingsTabOpener.open (Settings, new). The spec's gaps sit where no unit test can reach: what the real model says, and Obsidian's own handling of the link.

Markers: [y] covered directly, [n] not covered, [i] covered indirectly.

- [2-prompt.md](2-prompt.md) - ModelsRole, CommandSection, QuestionSection, SkillSection and SystemPrompt (Model)
- [3-engine-and-wiring.md](3-engine-and-wiring.md) - ToolCatalogue, HarnessToolsService and TurnOpener (Engine), HarnessToolsFactory and EngineFactory (Wiring)
- [4-link-and-evals.md](4-link-and-evals.md) - SettingsTabOpener (Settings), TytoPlugin (Plugin), and GivenParser, EvalSettings and GivenSection (Evals)

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Plugin["TytoPlugin [Plugin]<br/>onload registers tyto-settings"]
    Opener["SettingsTabOpener [Settings, new]<br/>open"]
    HFactory["HarnessToolsFactory [Wiring]<br/>buildHarnessTools passes a read"]
    EFactory["EngineFactory [Wiring]<br/>buildTurnFactory passes a read"]
    Harness["HarnessToolsService [Engine]<br/>searchEnabledFn"]
    Opener2["TurnOpener [Engine]<br/>searchEnabledFn"]
    Catalogue["ToolCatalogue [Engine]<br/>describeForSearch, new"]
    Prompt["SystemPrompt [Model]<br/>build passes searchEnabled"]
    Role["ModelsRole [Model]<br/>searchRules, new"]
    Sections["CommandSection, QuestionSection, SkillSection [Model]<br/>search-off rules"]
    Given["GivenParser, EvalSettings, GivenSection [Evals]<br/>searchEnabled"]

    Plugin --> Opener
    HFactory --> Harness
    EFactory --> Opener2
    EFactory --> Harness
    Harness --> Catalogue
    Prompt --> Role
    Prompt --> Sections
```

Arrows: uses-relationship (client to supplier).

## Gaps

- SettingsTabOpener.open: an app.setting with openTabById but no open is untested. The guard is one expression, so the risk is low.
- No unit test covers a turn with no note open and search off. The design rests that on the system prompt alone, and the acceptance check "A question with no note open gets the same reply" is the test.
- Whether the model gives the reply, keeps the link and still edits the open note is the three search-off evals' to show. They have not run: CLAUDE.md § Evals leaves that to Ilya.
- Whether a click or tap on the rendered link reaches the handler is the acceptance check on the settings link, on desktop and a phone.
