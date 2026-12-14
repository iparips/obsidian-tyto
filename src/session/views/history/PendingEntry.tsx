import { Phase } from '../../models/panel-state'
import { ModelCallsSeen } from '../hooks/useModelCalls'
import { useWaitSeconds } from '../hooks/useWaitSeconds'

// Naming the wait is what makes a stall diagnosable: a transcription that hangs
// and a model that hangs look identical otherwise (FR10).
const PENDING_LINES: Partial<Record<Phase, string>> = {
  transcribing: 'Transcribing…',
  thinking: 'Thinking…',
  cancelling: 'Stopping…',
}

// Most calls return sooner, and a count that flashes and vanishes is noise.
export const SHOW_COUNT_FROM_SECONDS = 3

export const PendingEntry = ({
  phase,
  modelCalls,
}: {
  phase: Phase
  modelCalls: ModelCallsSeen
}) => {
  const seconds = useWaitSeconds(waitKeyOf(phase, modelCalls))
  const line = PENDING_LINES[phase]
  if (!line) return null
  return (
    <div className="tyto-pending" aria-label="Turn in progress">
      {line}
      {countOf(seconds)}
    </div>
  )
}

// A wait on a provider: the transcription, or the call in flight. Thinking
// between calls is the harness's own work, so it keys nothing.
const waitKeyOf = (phase: Phase, modelCalls: ModelCallsSeen): string | null => {
  if (phase === 'transcribing') return 'transcribing'
  if (phase === 'thinking' && modelCalls.inFlight) return `call ${modelCalls.started}`
  return null
}

const countOf = (seconds: number | null): string =>
  seconds !== null && seconds >= SHOW_COUNT_FROM_SECONDS ? ` ${seconds} s` : ''
