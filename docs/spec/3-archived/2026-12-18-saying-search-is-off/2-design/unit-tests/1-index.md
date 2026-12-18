---
created: 2026-12-18
updated: 2026-12-18
---

# Unit Tests: Saying Search Is Off

The unit-test plan, one heading per production method the design changes. No test drives the model: whether it gives the reply is the evals' and the acceptance criteria's to show. The prompt tests build the prompt through systemPromptText in src/testUtils/model/system-prompt-texts.ts, as the files already do.

- [2-prompt-sections.md](2-prompt-sections.md) - ModelsRole, CommandSection and QuestionSection (Model)
- [3-skills-and-fixtures.md](3-skills-and-fixtures.md) - SkillSection and the two prompt fixtures (Model)
- [4-link-and-tools.md](4-link-and-tools.md) - SettingsTabOpener (Settings), TytoPlugin (Plugin) and ToolCatalogue (Engine)
- [5-live-setting.md](5-live-setting.md) - reading search live: HarnessToolsFactory and EngineFactory (Wiring), HarnessToolsService and TurnOpener (Engine)
- [6-evals.md](6-evals.md) - search_enabled in the eval harness: GivenParser, EvalSettings and GivenSection (Evals)

## Existing Tests That Move To Search On

Each asserts search text with search off, which the change removes. Each gains search on and keeps its assertion:

- system-prompt-commands.test.ts:129, :143 and :160, by passing `[]` and `true` after the catalogue
- system-prompt-commands.test.ts:47, whose prompt has search off, compares against `SkillSection.rules(false)`
- system-prompt-skills.test.ts:48 and :84, by passing `true` after the catalogue
- system-prompt-asking.test.ts:117, by a withCommands variant that turns search on
