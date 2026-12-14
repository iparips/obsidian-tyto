import { AskedEntries } from './asked-entries'
import { PanelAction } from '../models/panel-action'
import { PanelControls } from './panel-controls'
import { PanelState } from '../models/panel-state'
import { ProgressEntries } from './progress-entries'
import { ReportedEntries } from './reported-entries'
import { TurnEndings } from './turn-endings'

// Hands each action to the family that reduces it. The asking family is the one
// left, so this compiles only while every action belongs to a family.
export class PanelReducer {
  static reduce(state: PanelState, action: PanelAction): PanelState {
    if (PanelControls.handles(action)) return PanelControls.reduce(state, action)
    if (TurnEndings.handles(action)) return TurnEndings.reduce(state, action)
    if (ReportedEntries.handles(action)) return ReportedEntries.reduce(state, action)
    if (ProgressEntries.handles(action)) return ProgressEntries.reduce(state, action)
    return AskedEntries.reduce(state, action)
  }
}
