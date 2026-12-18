import { OpenMode } from '../../../settings'
import { TurnEndingKind } from '../../../model'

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
  // One entry for a when.utterance case; several run in order in one session.
  utterances: readonly string[]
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
  // Null runs the case at EVAL_MAX_TURN_STEPS.
  turnStepBudget: number | null
  // False only where the case sets search_enabled: false.
  searchEnabled: boolean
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
  // Keyed by turn number from 1. Empty for a single-utterance case.
  turns: ReadonlyMap<number, TurnExpectations>
}

// The checks on one turn of a several-utterance case.
export interface TurnExpectations {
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
  reply: ReplyExpectation | null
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

// The text the turn ended on, an answer or a reply.
export interface ReplyExpectation {
  contains: readonly string[]
}
