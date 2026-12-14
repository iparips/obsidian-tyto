import { PanelAction, ReportAction } from '../models/panel-action'
import { PanelState } from '../models/panel-state'

const REPORTS = {
  instructions: true,
  warned: true,
  targetMoved: true,
  answer: true,
} satisfies Record<ReportAction['type'], true>

// What a running turn reports beside its progress lines. None moves the phase:
// the turn is still running.
export class ReportedEntries {
  static handles(action: PanelAction): action is ReportAction {
    return action.type in REPORTS
  }

  static reduce(state: PanelState, action: ReportAction): PanelState {
    switch (action.type) {
      case 'instructions':
        return state.withEntry(state.phase, { kind: 'instructions', text: action.text })
      case 'warned':
        return state.withEntry(state.phase, { kind: 'warning', text: action.text })
      // The change worth seeing: a turn starts on the session's note and only a
      // tool moves it, so the turn shows the note it is on now (D5).
      case 'targetMoved':
        return state.withOpenTurn((turn) => ({ ...turn, target: action.path }))
      case 'answer':
        return state.withEntry(state.phase, {
          kind: 'answer',
          text: action.text,
          sources: action.sources,
        })
    }
  }
}
