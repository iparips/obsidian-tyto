---
created: 2026-12-05
updated: 2026-12-05
---

# Design: New Interfaces For The Case

What a parsed case file holds, after the fakes in [5-design-interfaces-fakes.md](5-design-interfaces-fakes.md) and before the run in [5-design-interfaces-runner.md](5-design-interfaces-runner.md). The YAML each type reads is in [5-design-case-format.md](5-design-case-format.md).

src/testUtils/evals/case/eval-case.ts, declaration only:

```typescript
// Flat, though the file groups it as description, given, when and then: the parser maps the groups.
export interface EvalCase {
  // The file name without .yaml.
  id: string
  description: string
  utterance: string
  today: Date
  target: string | null
  overlayNotes: ReadonlyMap<string, string>
  editorText: string | null
  commands: readonly DeclaredCommand[]
  answers: ScriptedAnswerLists
  expectations: CaseExpectations
  runs: number
  passRate: number
  openMode: OpenMode
}
export interface DeclaredCommand {
  id: string
  name: string
  opens: string
  creates: string | null
}
// A null choice is a decline.
export interface ScriptedAnswerLists {
  chooseNote: readonly (string | null)[]
  askUser: readonly string[]
}
// A section the case leaves out is null and its check passes, except the vault default: only the target may change.
export interface CaseExpectations {
  vault: VaultExpectations | null
  toolCalls: ToolCallExpectations | null
  conversation: ConversationExpectations | null
}
export interface VaultExpectations {
  note: NoteExpectation | null
  // Null: only the target may change. Empty: nothing may.
  changedOnly: readonly string[] | null
}
export interface ToolCallExpectations {
  called: readonly string[]
  notCalled: readonly string[]
  before: readonly (readonly [string, string])[]
  oneOf: readonly (readonly [string, string])[]
  calledWith: readonly CallExpectation[]
  noEdit: boolean
  maxTurnSteps: number | null
}
export interface ConversationExpectations {
  ending: TurnEndingKind | null
  answer: AnswerExpectation | null
}
export interface CallExpectation {
  tool: string
  args: Record<string, unknown>
}
export interface NoteExpectation {
  path: string
  equals: string | null
  contains: string | null
  under: { heading: string; contains: string } | null
}
export interface AnswerExpectation {
  contains: readonly string[]
  sources: readonly string[]
}
```
