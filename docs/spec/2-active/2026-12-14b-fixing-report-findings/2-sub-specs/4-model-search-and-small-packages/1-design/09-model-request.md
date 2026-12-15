---
created: 2026-12-14
updated: 2026-12-14
---

# The Model Request: Capabilities, Step And Offered Tools

D4.1's answer. One model call is built from four things, and ModelRequest carries them as four values in place of nine fields. The tool list is derived from the same value the system prompt reads, so the two cannot disagree.

## The Four Parts

| Part          | Holds                                          | Lives              | Feeds                                                 |
| ------------- | ---------------------------------------------- | ------------------ | ----------------------------------------------------- |
| capabilities  | allowed commands, search enabled, vault skills | read once per step | the system prompt and the tool list                   |
| agentsMdChain | the AGENTS.md files in force                   | read per turn      | the system prompt                                     |
| step          | target note, turn number, today, budget        | read per step      | the note context, date and budget messages            |
| chatHistory   | the abridged messages of earlier steps         | across turns       | the messages between the system prompt and the step's |

AGENTS.md stays out of capabilities: it decides no tool, and capabilities means exactly what decides the tool list. The step group is named for the turn step, per docs/developer/architecture/2-vocabulary.md, because only the turn number is fixed for the turn: the budget is read before each call, today per call, and the target can move mid-turn.

## New Interfaces

All in model, exported through model/index.ts. ModelCapabilities (Model, new) in model-capabilities.ts, StepContext (Model, new) in step-context.ts, OfferedTools (Model, new) in providers/models/offered-tools.ts.

```typescript
// What this vault lets the model do this turn: the tool list and the system
// prompt are both read off it.
export class ModelCapabilities {
  constructor(
    readonly commands: readonly AllowedObsidianCommand[],
    readonly searchEnabled: boolean,
    readonly skills: readonly Skill[],
  ) {}
  hasCommands(): boolean
  definesSkills(): boolean
}

export class StepContext {
  constructor(
    readonly note: NoteDetails | null,
    readonly turnNumber: number = 1,
    readonly today: Today = Today.of(),
    readonly budget: TurnBudget,
  ) {}
}

export class ModelRequest {
  constructor(
    readonly capabilities: ModelCapabilities,
    readonly agentsMdChain: AgentsMdChain,
    readonly step: StepContext,
    readonly chatHistory: readonly ChatMessage[],
  ) {}
}

export class OfferedTools {
  private constructor(
    readonly schemas: readonly ToolSchema[],
    readonly choice: ToolChoice,
  ) {}
  static of(schemas: readonly ToolSchema[], choice: ToolChoice = 'auto'): OfferedTools
}
```

StepContext keeps ModelRequest's turnNumber and today comments, defaults and order, so prompt-factory.test.ts's system-today test still reaches the default. ModelRequest.hasCommands moves to ModelCapabilities. model's root holds 10 files besides index.ts after this and UnresolvedDate's move, at the limit.

## Today | New

| File                                     | Today                                                                                 | New                                                                                                      |
| ---------------------------------------- | ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| model/providers/types.ts                 | complete(messages, tools, signal?, listener?, toolChoice?)                            | complete(messages, offered, signal?, listener?)                                                          |
| model/providers/mistral-provider.ts      | payload reads tools and toolChoice                                                    | buildPayload(messages, offered) reads offered.schemas and offered.choice                                 |
| model/prompt/prompt-factory.ts           | reads request.allowedCommands, skills, searchEnabled, note, turnNumber, today, budget | reads request.capabilities and request.step; SystemPrompt.build's signature is unchanged                 |
| engine/tools/harness-tools-service.ts    | allowedCommands(), hasWhitelistedCommands(), getToolCallSchemas(skillsExist)          | buildCapabilities(skills): ModelCapabilities, resolving the command catalogue once per step              |
| engine/tools/schemas/tool-catalogue.ts   | forCapabilities(commandsAllowed, searchEnabled, skillsExist)                          | offer(capabilities, choice = 'auto'): OfferedTools                                                       |
| engine/turn/model-request-factory.ts     | build passes nine values; getToolSchemas() asks the harness                           | build passes buildCapabilities(skills), the chain, a StepContext and the history; getToolSchemas deleted |
| engine/turn/model-service.ts             | ask passes getToolSchemas() and toolChoice                                            | ask passes ToolCatalogue.offer(request.capabilities, toolChoice); recordCall reads request.step.budget   |
| engine/tool-call-gate.ts                 | offeredToolNames reads getToolCallSchemas(definesSkills())                            | `ToolCatalogue.offer(harnessToolsService.buildCapabilities(currentTurnRepository.skills())).schemas`     |
| engine/turn/model-caller.ts              | call(messages, tools, signal, toolChoice)                                             | call(messages, offered, signal)                                                                          |
| testUtils/evals/provider, two forwarders | complete forwards tools and toolChoice                                                | complete takes and forwards offered                                                                      |

allowedCommands() and hasWhitelistedCommands() are deleted where a grep shows no other reader. hasSearchEnabled() stays: engine-factory.ts and answer-from-search-tool.ts read it, and execute's own refusal is deliberate.

## Tests

The signal and listener keep positions 2 and 3, so every mock reading them is untouched. Line numbers are main's on 2026-12-14; sub-spec 5's build may move the eval ones, so grep at build time.

| File                                                                          | Edit                                                                                                                             |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| model/prompt/tests/prompt-factory.test.ts                                     | aRequest at line 14 builds the four parts                                                                                        |
| model/providers/tests/mistral-provider.test.ts                                | complete takes `OfferedTools.of(TOOLS)`, and `OfferedTools.of(TOOLS, 'none')` for the tool-choice test                           |
| engine/tools/schemas/tests/tool-catalogue.test.ts                             | lines 7 and 18 call offer with a ModelCapabilities and read .schemas                                                             |
| engine/tools/tests, seven harness-tools-*.test.ts files                       | getToolCallSchemas() becomes offeredSchemasOf(harness) (Engine tests, new) in src/testUtils/engine                               |
| engine/turn/tests/model-request-factory.test.ts                               | build's tests read request.step.note; the getToolSchemas describe at 61 is deleted, its branch already in tool-catalogue.test.ts |
| engine/turn/tests/model-caller.test.ts                                        | lines 33 and 61 pass and expect `OfferedTools.of([], 'none')`                                                                    |
| engine/turn/tests/conversation-turn-runner-endings.test.ts                    | the mock at 145 reads `offered.choice`; 163 destructures offered; 165 and 169 read `.schemas` and `.choice`                      |
| engine/turn/tests/conversation-turn-runner-endings-refused.test.ts            | line 61 reads `call[1].choice` where it read `call[4]`                                                                           |
| testUtils/evals/run/tests/turn-driver.test.ts                                 | toolsAt at 56-57 casts to OfferedTools and maps `.schemas`                                                                       |
| engine/tests/edit-engine-unbound.test.ts 129, edit-engine-lookups.test.ts 100 | `mock.calls[0][1].schemas`                                                                                                       |
| testUtils/evals/provider/tests, both files                                    | calls pass `OfferedTools.of([])`; the 'none' cases at retrying 91-96 and breaker 54-56 pass `OfferedTools.of([], 'none')`        |

Expected values that change their expression, not their claim: endings 165 and 169, endings-refused 61, model-caller 61, retrying 95, 96 and 127, breaker 56 and 67. The build's self-review lists each.

## Docs, In The Same Commit

2-vocabulary.md's Words This File Settles gains two rows:

| Concept                                                                         | Word               | Not                             |
| ------------------------------------------------------------------------------- | ------------------ | ------------------------------- |
| What this vault lets the model do this turn: allowed commands, search, skills   | Model capabilities | Tool capabilities, capabilities |
| Where the turn stands at one turn step: target note, turn number, today, budget | Step context       | Turn context, turn metadata     |

5-asking-the-model.md: the collaborator table's HarnessToolsService row supplies "the model capabilities"; line 57's `allowedCommands` arrow becomes `buildCapabilities(skills)`; lines 79-84 become `ToolCatalogue.offer(capabilities, toolChoice)`, `call(messages, offered, signal)` and `complete(messages, offered, signal, stopwatch)`, keeping the notes.
