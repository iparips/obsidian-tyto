---
created: 2026-12-18
updated: 2026-12-18
---

# Design: Saying Search Is Off When A Request Needs It

## Goal

With vault search off, the system prompt stops telling the model to search and tells it search is off, with a fixed reply carrying an obsidian://tyto-settings link. TytoPlugin (Plugin) registers a protocol handler for that link, which opens Obsidian's settings on Tyto's tab. The eval harness lets a case turn search off and gains two search-off cases, and the README and user guide warn a new user before their first question.

- [3-prompt-changes.md](3-prompt-changes.md) - which prompt sections change with search off, with and without commands, their text, and the ask_user description
- [4-fixture.md](4-fixture.md) - release-3-prompt.txt re-recorded, in full
- [5-settings-link.md](5-settings-link.md) - the protocol handler and SettingsTabOpener (Settings, new)
- [6-evals.md](6-evals.md) - search_enabled in a case, and the two new cases
- [7-docs.md](7-docs.md) - the replacement text for the README, the user guide and the eval docs
- [unit-tests/1-index.md](unit-tests/1-index.md) - the unit-test plan, per method
- [8-decisions.md](8-decisions.md) - no open decisions; the assumptions the design rests on

## Behaviour Change

| Concern                                               | Today                                                     | New                                                                     |
| ----------------------------------------------------- | --------------------------------------------------------- | ----------------------------------------------------------------------- |
| Prompt, search off, no commands                       | Reach line only; nothing says why the model cannot search | Reach line, then the search-off rules and the fixed reply with the link |
| Prompt, search off, commands allowed                  | Widened reach line; command and question sections say search and choose_note | The same search-off rules, plus a line that a listed command still opens its note; no section mentions search or choose_note |
| Skill section, search off                             | Says to search where no command reaches the skill's note  | Says reaching that note needs search, so give the search-off reply     |
| ask_user description, search off with commands        | "a search found nothing", "search, then offer them with choose_note" | Ask only when the instruction is unclear; a note no command opens gets the search-off reply |
| Prompt and tools, search on                           | Unchanged                                                 | Unchanged byte for byte: every-section-prompt.txt stays green          |
| release-3-prompt.txt                                  | 66 lines                                                  | Re-recorded with nine search-off lines after the reach line           |
| obsidian://tyto-settings                              | Opens nothing                                             | Opens Obsidian's settings on Tyto's tab                                 |
| Eval case given                                       | Search always on                                          | search_enabled: false turns it off for the case                         |
| Logging                                               | None on these paths                                       | None                                                                    |

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant User as Utterance [Panel]
    participant Factory as PromptFactory [Model]
    participant Prompt as SystemPrompt [Model]
    participant Role as ModelsRole [Model]
    participant Model as Edit model [Mistral]
    participant Obsidian as obsidian:// URL [Obsidian]
    participant Plugin as TytoPlugin [Plugin]
    participant Opener as SettingsTabOpener [Settings, new]

    User->>Factory: PromptFactory.build
    Factory->>Prompt: SystemPrompt.build(chain, commands, skills, searchEnabled)
    Prompt->>Role: ModelsRole.build(commands, searchEnabled)
    alt "Today"
        Role-->>Prompt: role rules and reach line
        Note over Prompt: command and question sections still name search and choose_note
    else "Proposed"
        alt "Search on"
            Role-->>Prompt: as today
            Note over Prompt: every section as today
        else "Search off"
            rect rgba(46, 160, 67, 0.35)
            Role-->>Prompt: reach line, then the search-off rules
            end
            Note over Prompt: command, question and skill sections drop their search lines
            Prompt-->>Model: system prompt
            Model-->>User: fixed reply with the Tyto's settings link
            rect rgba(46, 160, 67, 0.35)
            User->>Obsidian: click or tap obsidian://tyto-settings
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
2. The prompt: the search-off rules in ModelsRole, the search line in CommandSection, the commands-only rules in QuestionSection, the search-off note rules in SkillSection, SystemPrompt passing searchEnabled on, release-3-prompt.txt re-recorded with a line added to the fixture test's history comment, and the existing tests that relied on search text with search off moved to search on.
3. The ask_user description: ASK_USER_WITHOUT_SEARCH_SCHEMA and ToolCatalogue swapping it in, with tests.
4. The eval harness: search_enabled, with tests, then the two cases under evals/cases/search-turned-off.
5. The docs: README, the user guide and the eval docs, per [7-docs.md](7-docs.md).

## Out Of Scope

- VaultInstructions (Model) says "so a search runs against it rather than against a guess". It explains why the layout matters and tells the model to do nothing, so it stays.
- The refusal text in HarnessToolsService (Engine), "searching the vault is turned off in settings". No search tool is offered with search off, so the model never reaches it.
- The setting's own description in VAULT_ROWS (Settings). The requirements change only docs/user/4-settings.md.
- NoNoteBoundMessage (Model) stays as it is: the search-off rules sit in the system prompt, which a turn with no note open also sends. See [8-decisions.md](8-decisions.md).

## References

- [Requirements](../1-requirements/1-requirements.md), [decisions](../1-requirements/2-decisions.md) and [acceptance criteria](../1-requirements/3-acceptance-criteria.md)
- src/model/prompt/system-prompt.ts:33, :37, :40, :42 - the four section calls that gain searchEnabled
- src/model/prompt/system-prompt-sections/models-role.ts:21 - the reach line the search-off rules follow
- src/model/prompt/system-prompt-sections/command-section.ts:30 - the search line
- src/model/prompt/system-prompt-sections/question-section.ts:5-8, :14-26 - the rules sent with commands
- src/model/prompt/system-prompt-sections/skill-section.ts:8-11, :14, :29-35 - the search lines in the skill rules
- src/engine/tools/schemas/ask-user-tool-schema.ts:7 and src/engine/tools/schemas/tool-catalogue.ts:40-48 - the ask_user description and where schemas are built
- src/main.ts:17-31 - TytoPlugin.onload
- src/testUtils/__mocks__/obsidian/plugin.ts:3-6, :11-17 - the mock manifest and the recorder
- src/testUtils/evals/run/eval-settings.ts:18, src/testUtils/evals/case/parse/conversation-parser.ts:37-41, src/testUtils/evals/check/conversation-check.ts:50-57 - the eval sites
