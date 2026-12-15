import { ChatTurn, ToolCall } from '../model/providers/types'
import { TFile } from 'obsidian'
import { SessionRepository } from '../engine/session-repository'
import { Outcome } from '../shared/models/outcome'
import { TurnEnding } from '../engine/turn/ending/turn-ending'
import { TurnEndingKind } from '../model/history/turn-ending-kind'
import { TurnBudget } from '../model/turn-budget'
import { DailyNoteFormat } from '../search/daily-notes/daily-note-format'
import { DailyNoteSpan } from '../search/daily-notes/daily-note-span'
import { DailyNoteDating } from '../search/daily-notes/daily-note-dating'

let nextCallId = 0

export const aToolCall = (name: string, args: Record<string, unknown>): ToolCall =>
  new ToolCall(`call-${nextCallId++}`, name, args)

export const aToolTurn = (...calls: ToolCall[]): ChatTurn => ChatTurn.ofToolCalls(calls)

// The reply shape a sentence alongside a batch produces, which aToolTurn
// cannot express: it is variadic over calls, so it has no room for a text.
export const aSpokenToolTurn = (content: string, ...calls: ToolCall[]): ChatTurn =>
  ChatTurn.ofToolCalls(calls, content)

export const aTextTurn = (content: string): ChatTurn => ChatTurn.ofText(content)

// Returns each reading in turn, then repeats the last.
export const aClock = (...readingsMs: number[]): (() => number) => {
  let next = 0
  return () => readingsMs[Math.min(next++, readingsMs.length - 1)]
}

// The shape the panel reads off a finished turn. Replied by default, which is
// every ending the outcome alone used to say.
export const aTurnEnding = (
  outcome: Outcome<string>,
  kind: TurnEndingKind = TurnEndingKind.Replied,
  closingSummary: string | null = null,
): TurnEnding => TurnEnding.of(kind, outcome, closingSummary)

export const aSession = (path = 'note.md'): SessionRepository =>
  new SessionRepository({ path, basename: path.replace(/\.md$/, '') } as TFile)

// A published line flattened to one string, so a test asserts what the turn
// said in one value. The note is a field rather than part of the detail, so it
// is joined back on here rather than dropped.
export const stepTextOf = (step: {
  label: string
  detail: string
  note: string | null
}): string => {
  if (step.note === null) return `${step.label}: ${step.detail}`
  if (step.detail === '') return `${step.label}: ${step.note}`
  return `${step.label}: ${step.detail} — ${step.note}`
}

// A whole allowance of 20 with nothing spent, which is what a turn's first
// request states.
export const aTurnBudget = (overrides: Partial<TurnBudget> = {}): TurnBudget => ({
  callsLeft: 20,
  allowance: 20,
  batchedCallCost: 0.5,
  runningLow: false,
  ...overrides,
})

// A span over the sample vault's weekly format, read on Thursday 2026-11-19
// unless a test says otherwise. Throws on a refusal, which no caller expects.
export const aDailyNoteSpan = (
  from: string | undefined,
  to: string | undefined,
  format = '[Week-]WW/MM-DD-ddd',
  today = new Date(2026, 10, 19),
): DailyNoteSpan => {
  const outcome = DailyNoteSpan.of(from, to, new DailyNoteFormat(format), today)
  if (outcome.hasFailed()) throw new Error(outcome.message)
  if (outcome.value === null) throw new Error('no span: neither from nor to was given')
  return outcome.value
}

export const aDailyNoteDating = (
  format = '[Week-]WW/MM-DD-ddd',
  today = new Date(2026, 10, 19),
): DailyNoteDating => {
  const dating = DailyNoteDating.of(new DailyNoteFormat(format), today)
  if (dating === null) throw new Error('no dating: the format was null')
  return dating
}
