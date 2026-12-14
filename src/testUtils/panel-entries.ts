import { PanelEntry, PanelTurn, ProgressLine } from '../session/models/panel-state'

type EntryOf<Kind extends PanelEntry['kind']> = Extract<PanelEntry, { kind: Kind }>

// Panel entries built from what a case states, the rest defaulted to the plain
// case: a line that ran, on the turn's own note, through the editor.
export const aProgressLine = (
  label: string,
  detail: string,
  overrides: Partial<ProgressLine> = {},
): ProgressLine => ({
  label,
  detail,
  refused: false,
  note: null,
  wroteDirect: false,
  ...overrides,
})

export const aProgressEntry = (...lines: ProgressLine[]): EntryOf<'progress'> => ({
  kind: 'progress',
  lines,
})

export const aUserEntry = (text: string, transcriptionMs?: number): EntryOf<'user'> =>
  transcriptionMs === undefined ? { kind: 'user', text } : { kind: 'user', text, transcriptionMs }

export const aChoiceEntry = (
  candidates: string[],
  text: string,
  pending = false,
): EntryOf<'choice'> => ({
  kind: 'choice',
  candidates,
  pending,
  text,
})

export const aPanelTurn = (entries: PanelEntry[], target: string | null = null): PanelTurn => ({
  kind: 'turn',
  target,
  entries,
})

// Every kind a panel entry can be, once: the place a new kind is added, so the
// round trip that writes the session to disk is checked against it.
export const oneOfEachPanelEntry = (): PanelEntry[] => [
  { kind: 'user', text: 'add a heading' },
  { kind: 'assistant', text: 'added it' },
  { kind: 'error', step: 'chat', text: 'the provider failed' },
  { kind: 'instructions', text: 'loaded the journal skill' },
  { kind: 'warning', text: 'the note moved' },
  aProgressEntry(aProgressLine('read_note', 'day.md')),
  { kind: 'answer', text: 'three notes', sources: ['day.md'] },
  { kind: 'cancelled', text: 'Stopped. Nothing was changed.' },
  aChoiceEntry(['a.md', 'b.md'], 'which note', true),
  { kind: 'question', pending: true, suggestions: ['yes'], text: 'go ahead?' },
  { kind: 'restored', text: 'Session restored.' },
]
