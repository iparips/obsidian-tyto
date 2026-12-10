import { FailureStep } from '../../shared/models/outcome'

// Everything that moves the panel on: the user's own actions, and what a turn
// reports as it runs. One union, so the reducer's switch is exhaustive.
export type PanelAction =
  | { type: 'recordingStarted' }
  | { type: 'stopRequested' }
  | { type: 'cancelled' }
  // The note the turn starts on, which is the session's: a user who says "add
  // bananas" expects the edit to land on the note in front of them (D5).
  // transcriptionMs is how long the transcription call ran. Absent on a typed utterance.
  | { type: 'transcript'; text: string; target: string | null; transcriptionMs?: number }
  | { type: 'summary'; text: string }
  // An exhausted turn: the model's summary when the request for one succeeded,
  // then the harness line.
  | { type: 'turnExhausted'; summary: string | null; message: string }
  // retryable is the hook saying it is still holding the audio, which only a
  // transcription failure has behind it.
  | {
      type: 'failed'
      step: FailureStep
      message: string
      retryable?: boolean
      transcriptionMs?: number
    }
  | { type: 'instructions'; text: string }
  | { type: 'warned'; text: string }
  // A tool opened a note, so the running turn is writing somewhere new. Its own
  // action rather than the retargets channel, which carries session moves too
  // and those show nowhere (D4).
  | { type: 'targetMoved'; path: string | null }
  | {
      type: 'progressLine'
      label: string
      detail: string
      refused: boolean
      note: string | null
      wroteDirect: boolean
    }
  // What the turn has spent, published each time the counter is charged so a
  // user watching a long turn can stop it before it runs out (D7).
  | { type: 'turnSpent'; used: number; budget: number }
  | { type: 'modelCallEnded'; durationMs: number }
  | { type: 'answer'; text: string; sources: string[] }
  // The turn ended on its answer, which the answer action already appended, so
  // this settles the turn and adds no entry of its own.
  | { type: 'turnAnswered' }
  | { type: 'cancelRequested' }
  | { type: 'turnCancelled'; notesWritten: readonly string[] }
  | { type: 'choiceRequested'; candidates: string[]; purpose: string }
  // The path the user picked, or null when they declined every candidate.
  | { type: 'choiceAnswered'; chosen: string | null }
  | { type: 'questionAsked'; text: string; suggestions: string[] }
  | { type: 'questionAnswered' }
