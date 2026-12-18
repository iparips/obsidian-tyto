import { CaseExpectations, EvalCase, ToolCallExpectations } from './case/eval-case'

// A case as the parser would answer it for the minimal file, so a test states
// only the fields its assertion reads.
export const anEvalCase = (fields: Partial<EvalCase> = {}): EvalCase => ({
  id: 'a-case',
  group: 'a-group',
  testIntent: 'A case',
  rationale: '- Why it holds',
  utterances: ['do the thing'],
  today: new Date(2026, 10, 19, 9),
  target: null,
  overlayNotes: new Map(),
  editorText: null,
  commands: [],
  answers: { chooseNote: [], askUser: [] },
  expectations: aCaseExpectations(),
  runs: 5,
  passRate: 0.8,
  openMode: 'confirm',
  turnStepBudget: null,
  searchEnabled: true,
  ...fields,
})

// What a case expects with every section null, so a test sets only the one it checks.
export const aCaseExpectations = (fields: Partial<CaseExpectations> = {}): CaseExpectations => ({
  vault: null,
  toolCalls: null,
  conversation: null,
  turns: new Map(),
  ...fields,
})

// A tool_calls section expecting nothing, so a test sets only the list it checks.
export const aToolCallExpectations = (
  fields: Partial<ToolCallExpectations> = {},
): ToolCallExpectations => ({
  called: [],
  notCalled: [],
  before: [],
  oneOf: [],
  calledWith: [],
  noEdit: false,
  maxTurnSteps: null,
  ...fields,
})
