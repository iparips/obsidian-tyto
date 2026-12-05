import { Listeners } from './listeners'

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

// The header follows every retarget, where the timeline only wants the ones the
// user made: a tool that opened a note already said so in the steps.
export interface RetargetReport {
  path: string | null
  byUser: boolean
}

// What the turn has drawn of its allowance, published as it is charged. Its own
// channel rather than a field on a progress line: a line is one thing the turn
// did, and a batch charged once publishes several.
export interface TurnSpendReport {
  used: number
  budget: number
}

// Whether a provider call is in flight. The panel counts the wait itself, so
// the engine says only when one starts and ends.
export interface ModelCallReport {
  inFlight: boolean
  // null while the call is in flight
  durationMs: number | null
}

export interface ProgressLineReport {
  label: string
  detail: string
  refused: boolean
  // The note the line acted on, null where it acted on none. The panel names it
  // only where it differs from the turn's target, or wherever the write went
  // straight to the file.
  note: string | null
  wroteDirect: boolean
}

// One asker per session, held so the plugin can hand the engine a question
// before the panel has subscribed to it (NFR5). Unlike the channels above, it
// reads an answer back, which is what the publisher's one-way callbacks cannot
// do.
export class Asker<Request, Answer> {
  private askPanelFn: ((request: Request) => Promise<Answer>) | null = null

  constructor(private whenNobodyListens: Answer) {}

  subscribe(listenerFn: (request: Request) => Promise<Answer>): () => void {
    this.askPanelFn = listenerFn
    return () => (this.askPanelFn = null)
  }

  // A question nobody can see is one nobody answered, so the fallback stands in
  // rather than the turn parking on a promise no panel will settle (NFR1).
  ask(request: Request): Promise<Answer> {
    return this.askPanelFn?.(request) ?? Promise.resolve(this.whenNobodyListens)
  }
}
