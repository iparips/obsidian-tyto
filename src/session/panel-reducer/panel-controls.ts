import { ControlAction, PanelAction } from '../models/panel-action'
import { PanelState } from '../models/panel-state'

const CONTROLS = {
  recordingStarted: true,
  stopRequested: true,
  cancelled: true,
  transcript: true,
  cancelRequested: true,
} satisfies Record<ControlAction['type'], true>

// What the user's own controls do to the phase, and the turn a transcript opens.
export class PanelControls {
  static handles(action: PanelAction): action is ControlAction {
    return action.type in CONTROLS
  }

  static reduce(state: PanelState, action: ControlAction): PanelState {
    switch (action.type) {
      case 'recordingStarted':
        return PanelControls.withNothingToRetry(state).withPhase('recording')
      case 'stopRequested':
        return state.withPhase('transcribing')
      case 'cancelled':
        return state.withPhase('idle')
      // Opens a turn rather than appending beside one. The target starts as the
      // session's note, which is the answer for the majority of turns that name
      // no note at all (D5).
      case 'transcript':
        return PanelControls.withNothingToRetry(state).withItem('thinking', {
          kind: 'turn',
          target: action.target,
          entries: [{ kind: 'user', text: action.text, transcriptionMs: action.transcriptionMs }],
        })
      case 'cancelRequested':
        return state.withPhase('cancelling')
    }
  }

  // Both callers are moments the panel stops holding the audio: a transcript
  // came back, or a new recording replaced it. The control would otherwise
  // retry an utterance that is gone.
  private static withNothingToRetry(state: PanelState): PanelState {
    return state.mapEntries((entry) =>
      entry.kind === 'error' && entry.retryable ? { ...entry, retryable: false } : entry,
    )
  }
}
