import { SessionPanelProps } from '../session/views'
import { EditEngine } from '../engine'
import {
  SessionListeners,
  SessionProgress,
  TurnAskersService,
  TurnNotices,
  TranscriptRepository,
} from '../session'
import { OpenMode } from '../settings'
import { EngineAskers } from './engine-factory'

// Whether the session's leaf is on screen, and how to put it there. Only the
// plugin can answer either, and only the user's own click may open it (FR27).
export interface LeafPresence {
  isVisible: () => boolean
  reveal: () => void
}

// The props that come off the engine rather than off the plugin. Named so the
// spread that assembles them stays type-checked.
export type EnginePanelProps = Pick<
  SessionPanelProps,
  | 'processUtterance'
  | 'cancelTurn'
  | 'onWarning'
  | 'onProgressLine'
  | 'onTurnSpent'
  | 'onModelCall'
  | 'onAnswer'
  | 'onTargetNoteChanged'
  | 'onChoiceRequested'
  | 'onQuestionAsked'
  | 'notifySucceeded'
  | 'notifyFailed'
>

// Everything one session publishes on and parks on, built together so the panel
// and the engine reach the same set.
export class SessionChannels {
  private constructor(
    private session: SessionListeners,
    private askers: TurnAskersService,
    private notices: TurnNotices,
  ) {}

  static forLeaf(leaf: LeafPresence, openMode: OpenMode): SessionChannels {
    const notices = new TurnNotices(
      () => leaf.isVisible(),
      () => leaf.reveal(),
    )
    return new SessionChannels(
      new SessionListeners(),
      new TurnAskersService(notices, openMode),
      notices,
    )
  }

  buildSessionProgress(transcript: TranscriptRepository): SessionProgress {
    return new SessionProgress(this.session, transcript)
  }

  buildEngineAskers(): EngineAskers {
    return {
      noteChoiceService: (cancellation, chosen) =>
        this.askers.noteChoiceService(cancellation, chosen),
      userQuestionService: (cancellation) => this.askers.userQuestionService(cancellation),
    }
  }

  // Everything the panel reads off a running turn, and everything it answers a
  // parked one with.
  buildEnginePanelProps(engine: EditEngine): EnginePanelProps {
    const { session, askers, notices } = this
    return {
      processUtterance: (text) => engine.processUtterance(text),
      cancelTurn: () => engine.cancelTurn(),
      onWarning: (listenerFn) => session.warnings.subscribe(listenerFn),
      onProgressLine: (listenerFn) => session.steps.subscribe(listenerFn),
      onTurnSpent: (listenerFn) => session.spends.subscribe(listenerFn),
      onModelCall: (listenerFn) => session.modelCalls.subscribe(listenerFn),
      onAnswer: (listenerFn) => session.answers.subscribe(listenerFn),
      onTargetNoteChanged: (listenerFn) => session.retargets.subscribe(listenerFn),
      onChoiceRequested: (listenerFn) => askers.choices.subscribe(listenerFn),
      onQuestionAsked: (listenerFn) => askers.questions.subscribe(listenerFn),
      notifySucceeded: (summary) => notices.finished(summary),
      notifyFailed: (message) => notices.failed(message),
    }
  }
}
