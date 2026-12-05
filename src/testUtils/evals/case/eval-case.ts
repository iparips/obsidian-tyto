import { OpenMode } from '../../../settings/settings'
import { TurnEndingKind } from '../../../engine/turn/ending/turn-ending-kind'

// Flat, though the file groups it as test_intent, rationale, given, when and then: the parser maps the groups.
export interface EvalCase {
  // The file name without .yaml, unique across the suite.
  id: string
  // The folder under evals/cases.
  group: string
  // The behaviour the case tests, in one line.
  testIntent: string
  // Dot points, one per assertion or freedom: why no good answer can do without it, so a failure reads as the model's fault or the case's.
  rationale: string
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
  // The content the note is created with when absent; null opens an existing note only.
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
  // Empty when not asserted; every entry must appear.
  contains: readonly string[]
  under: { heading: string; contains: readonly string[] } | null
}

export interface AnswerExpectation {
  contains: readonly string[]
  sources: readonly string[]
}
