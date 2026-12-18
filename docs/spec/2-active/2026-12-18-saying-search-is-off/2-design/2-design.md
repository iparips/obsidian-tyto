---
created: 2026-12-18
updated: 2026-12-18
---

# Design: Saying Search Is Off When A Request Needs It

## Goal

With vault search off, the system prompt stops telling the model to search. It says search is off instead, and gives a fixed reply carrying an obsidian://tyto-settings link. TytoPlugin (Plugin) registers a protocol handler that opens Obsidian's settings on Tyto's tab for that link.

The engine reads the setting on every step, not once per session, so a toggle takes effect from the next turn with no Reset (D3). With search on, the prompt says so, so an earlier search-off reply does not hold the model back. The eval harness lets a case turn search off, and gains three search-off cases. The README and user guide warn a new user before their first question.

- [3-prompt-changes.md](3-prompt-changes.md) - which prompt sections change with search off, with and without commands, the search-on statement, and the ask_user description
- [4-fixture.md](4-fixture.md) - release-3-prompt.txt re-recorded in full, and the two lines every-section-prompt.txt gains
- [5-settings.md](5-settings.md) - the protocol handler, SettingsTabOpener (Settings, new), and reading search live
- [6-evals.md](6-evals.md) - search_enabled in a case, and the three new cases
- [7-docs.md](7-docs.md) - the replacement text for the README, the user guide and the eval docs
- [unit-tests/1-index.md](unit-tests/1-index.md) - the unit-test plan, per method
- [8-decisions.md](8-decisions.md) - no open decisions; the assumptions the design rests on

## Behaviour Change

| Concern                                        | Today                                                                        | New                                                                                                                          |
| ---------------------------------------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Prompt, search off, no commands                | Reach line only; nothing says why the model cannot search                    | Reach line, then the search-off rules and the fixed reply with the link                                                      |
| Prompt, search off, commands allowed           | Widened reach line; command and question sections say search and choose_note | The same search-off rules, plus a line that a listed command still opens its note; no section mentions search or choose_note |
| Skill section, search off                      | Says to search where no command reaches the skill's note                     | Says reaching that note needs search, so give the search-off reply                                                           |
| ask_user description, search off with commands | "a search found nothing", "search, then offer them with choose_note"         | Ask only when the instruction is unclear; a note no command opens gets the search-off reply                                  |
| Prompt, search on                              | Widened reach line                                                           | Widened reach line, then two lines saying search is on and an earlier search-off reply is out of date                        |
| every-section-prompt.txt                       | Recorded with search on                                                      | Re-recorded with the two search-on lines                                                                                     |
| Toggling search mid-session                    | No effect until Reset: the engine holds the value it was built with          | Takes effect from the next step's prompt, tool list and tool gate                                                            |
| release-3-prompt.txt                           | 66 lines                                                                     | Re-recorded with eleven search-off lines after the reach line                                                                |
| obsidian://tyto-settings                       | Opens nothing                                                                | Opens Obsidian's settings on Tyto's tab                                                                                      |
| Eval case given                                | Search always on                                                             | search_enabled: false turns it off for the case                                                                              |
| Logging                                        | None on these paths                                                          | None                                                                                                                         |

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant Step as Turn step [Engine]
    participant Request as ModelRequestFactory [Engine]
    participant Tools as HarnessToolsService [Engine]
    participant Scope as PluginScope [Wiring]
    participant Prompt as SystemPrompt [Model]
    participant Role as ModelsRole [Model]
    participant Model as Edit model [Mistral]
    participant Obsidian as obsidian:// URL [Obsidian]
    participant Plugin as TytoPlugin [Plugin]
    participant Opener as SettingsTabOpener [Settings, new]

    Step->>Request: ModelRequestFactory.build
    Request->>Tools: HarnessToolsService.buildCapabilities
    alt "Today"
        Note over Tools: searchEnabled is the boolean the session's engine was built with
        Tools-->>Request: ModelCapabilities
        Request->>Prompt: SystemPrompt.build, via PromptFactory
        Prompt->>Role: ModelsRole.build(commands, searchEnabled)
        Role-->>Prompt: role rules and reach line
        Note over Prompt: search off: command and question sections still name search and choose_note
    else "Proposed"
        rect rgba(46, 160, 67, 0.35)
        Tools->>Scope: searchEnabledFn, reading settings.searchEnabled
        Scope-->>Tools: the value last saved
        end
        Tools-->>Request: ModelCapabilities
        Request->>Prompt: SystemPrompt.build, via PromptFactory
        Prompt->>Role: ModelsRole.build(commands, searchEnabled)
        alt "Search on"
            rect rgba(46, 160, 67, 0.35)
            Role-->>Prompt: widened reach line, then SEARCH_ON_RULES
            end
        else "Search off"
            rect rgba(46, 160, 67, 0.35)
            Role-->>Prompt: reach line, then the search-off rules
            end
            Note over Prompt: command, question and skill sections drop their search lines
            Prompt-->>Model: system prompt, via the step
            Model-->>Step: fixed reply with the Tyto's settings link
            rect rgba(46, 160, 67, 0.35)
            Step->>Obsidian: the user clicks or taps obsidian://tyto-settings in the panel
            Obsidian->>Plugin: registered handler for tyto-settings
            Plugin->>Opener: SettingsTabOpener.open(app, manifest.id)
            Opener->>Obsidian: app.setting.open, then app.setting.openTabById
            end
        end
    end
```

Green: calls the change adds.

## Build Order

Each commit leaves `bun run test` green. None runs the eval suite: CLAUDE.md § Evals reserves that for Ilya.

1. The settings link: SettingsTabOpener, its export, the handler in TytoPlugin.onload, the Plugin mock's recorder, and their tests.
2. Reading search live: searchEnabledFn in HarnessToolsService and TurnOpener, their five construction sites, an EngineFactory test, and the tests.
3. The prompt (Model): the search rules in ModelsRole, CommandSection, QuestionSection and SkillSection, and SystemPrompt passing searchEnabled on. Both fixtures are re-recorded, and tests that relied on search text with search off move to search on. The main.test.ts case tying the prompt's link to SETTINGS_TAB_ACTION lands here, once the link is in the prompt.
4. The ask_user description: ASK_USER_WITHOUT_SEARCH_SCHEMA and ToolCatalogue swapping it in, with tests.
5. The eval harness: search_enabled, with tests, then the three cases under evals/cases/search-turned-off.
6. The docs: README, the user guide, the eval docs and AGENTS.md, per [7-docs.md](7-docs.md).

## Out Of Scope

- VaultInstructions (Model) says "so a search runs against it rather than against a guess". It explains why the layout matters and tells the model to do nothing, so it stays.
- The refusal text in HarnessToolsService (Engine), "searching the vault is turned off in settings". No search tool is offered with search off, so the model never reaches it.
- The setting's own description in VAULT_ROWS (Settings). The requirements change only docs/user/4-settings.md.
- NoNoteBoundMessage (Model) stays as it is: the search-off rules sit in the system prompt, which a turn with no note open also sends. See [8-decisions.md](8-decisions.md).

## References

- [Requirements](../1-requirements/1-requirements.md), [decisions](../1-requirements/2-decisions.md) and [acceptance criteria](../1-requirements/3-acceptance-criteria.md)
- src/model/prompt/system-prompt.ts:37, :40 - the two section calls that gain searchEnabled; :33 and :42 already pass it
- src/model/prompt/system-prompt-sections/models-role.ts:21, the reach line the search rules follow, and command-section.ts:30, question-section.ts:5-8, :14-26, skill-section.ts:8-11, :14, :29-35 - the search lines sent with search off
- src/engine/tools/schemas/ask-user-tool-schema.ts:7 and src/engine/tools/schemas/tool-catalogue.ts:40-48 - the ask_user description and where schemas are built
- src/main.ts:17-31 - TytoPlugin.onload; `src/testUtils/__mocks__/obsidian/plugin.ts`:3-6, :11-17 - the mock manifest and recorder
- src/wiring/harness-tools-factory.ts:38 and src/wiring/engine-factory.ts:88, where searchEnabled is snapshotted today, and src/engine/tools/harness-tools-service.ts:23, :36-38, :47, :54 and src/engine/turn/turn-opener.ts:26, :52 - the fields and reads that become live; harness-builder.ts:57, engine-builders.ts:140 and turn-opener.test.ts:39 construct them in tests
- src/testUtils/evals/run/eval-settings.ts:18, src/testUtils/evals/case/parse/given-parser.ts:12-21, :38, src/testUtils/evals/case/parse/case-groups.ts:2-11 - the eval sites
