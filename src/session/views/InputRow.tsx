import { ComponentChildren } from 'preact'
import { Phase } from '../models/panel-state'

export interface InputRowProps {
  phase: Phase
  // Takes the instruction field's place while recording, so the row keeps its
  // shape and the buttons stay under the thumb that reached for them.
  recordingStrip?: ComponentChildren
  draft: string
  onDraftChange: (text: string) => void
  onSend: () => void
  onCancel: () => void
  onRecord: () => void
  onStopRecording: () => void
}

// The row stays live while asking, unlike every other running phase: the user
// answers the question through it (FR18).
export const InputRow = (props: InputRowProps) => {
  const recording = props.phase === 'recording'
  const running = props.phase !== 'idle'
  return (
    <div className="tyto-input-row">
      <button
        aria-label={recording ? 'Send recording' : 'Record'}
        // Accented while recording, so the live state reads without the label
        // having to carry it.
        className={recording ? 'tyto-recording-button' : undefined}
        disabled={running && !recording}
        onClick={recording ? props.onStopRecording : props.onRecord}
      >
        {recording ? 'Send' : 'Mic'}
      </button>
      {recording ? (
        props.recordingStrip
      ) : (
        <input
          aria-label="Instruction"
          value={props.draft}
          disabled={running && props.phase !== 'asking'}
          onInput={(event) => props.onDraftChange(event.currentTarget.value)}
          onKeyDown={(event) => event.key === 'Enter' && props.onSend()}
        />
      )}
      {running ? (
        // Clickable until it is clicked, which is what stops a second click
        // reaching a turn that is already stopping.
        <button
          aria-label="Cancel"
          disabled={props.phase === 'cancelling'}
          onClick={props.onCancel}
        >
          Cancel
        </button>
      ) : (
        <button aria-label="Send" onClick={props.onSend}>
          Send
        </button>
      )}
    </div>
  )
}
