import { Listeners } from './listeners'
import { TurnSpendReport } from './models/panel-state'
import { ProgressLine } from '../engine'

export interface AnswerReport {
  text: string
  sources: string[]
}

// The channels beside the numbered steps: an answer entry and the header's
// target, each reaching the panel as its own kind. What a turn did reaches the
// steps list instead, so the order it happened in is the order it reads. The
// choice is not one of these: it reads an answer back, which is what the
// publisher's one-way channels cannot do.
export class SessionListeners {
  readonly answers = new Listeners<AnswerReport>()
  readonly retargets = new Listeners<RetargetReport>()
  readonly warnings = new Listeners<string>()
  readonly steps = new Listeners<ProgressLineReport>()
  readonly spends = new Listeners<TurnSpendReport>()
  readonly modelCalls = new Listeners<ModelCallReport>()
}

export interface RetargetReport {
  path: string | null
  // True when a tool moved the running turn's target. The next turn follows
  // either way.
  movesTurn: boolean
}

// Whether a provider call is in flight. The panel counts the wait itself, so
// the engine says only when one starts and ends.
export interface ModelCallReport {
  inFlight: boolean
  // null while the call is in flight
  durationMs: number | null
}

// What the panel shows of a step: the engine's line, field for field. The panel
// names the note only where it differs from the turn's target, or wherever the
// write went straight to the file.
export type ProgressLineReport = Pick<
  ProgressLine,
  'label' | 'detail' | 'refused' | 'note' | 'wroteDirect'
>
