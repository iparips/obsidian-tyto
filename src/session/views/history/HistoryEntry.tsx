import { PanelEntry } from '../../models/panel-state'
import { EntryWeights } from '../../models/entry-weight'
import { EntryChoice } from './EntryChoice'
import { EntrySuggestions } from './EntrySuggestions'
import { EntryText } from './EntryText'
import { MarkdownRenderFn } from '../markdown-render'
import { CopyButton } from '../CopyButton'

const ENTRY_CLASSES = {
  user: 'tyto-entry-user',
  assistant: 'tyto-entry-assistant',
  error: 'tyto-entry-error',
  instructions: 'tyto-entry-instructions',
  answer: 'tyto-entry-answer',
  cancelled: 'tyto-entry-cancelled',
  choice: 'tyto-entry-choice-line',
  question: 'tyto-entry-question',
  warning: 'tyto-entry-warning',
  progress: 'tyto-entry-progress-line',
  restored: 'tyto-entry-restored',
}

// A progress entry is rendered by HistoryTurn, which holds the target its lines
// are compared against, so it never reaches here and carries no text.
const entryText = (entry: PanelEntry) => {
  if (entry.kind === 'error') return `${entry.step} failed: ${entry.text}`
  return entry.kind === 'progress' ? '' : entry.text
}

// What an entry's controls call, passed down the history list together. Absent
// once the turn has ended, which is what leaves an unanswered question on screen
// as a record rather than a live prompt (FR32).
export interface EntryPorts {
  onChooseNote?: (chosen: string | null) => void
  onPickSuggestion?: (suggestion: string) => void
  onRetry?: () => void
  renderMarkdownFn?: MarkdownRenderFn
}

interface HistoryEntryProps {
  entry: PanelEntry
  ports?: EntryPorts
}

// eslint-disable-next-line complexity -- Each live control renders only on its own entry kind
export const HistoryEntry = ({ entry, ports = {} }: HistoryEntryProps) => {
  const text = entryText(entry)
  const weight = EntryWeights.of(entry.kind)

  return (
    <div className={`tyto-entry tyto-entry-${weight} ${ENTRY_CLASSES[entry.kind]}`}>
      <div className="tyto-entry-body">
        <EntryText text={text} renderMarkdownFn={ports.renderMarkdownFn} />
        {entry.kind === 'choice' && entry.pending && ports.onChooseNote && (
          <EntryChoice candidates={entry.candidates} onChoose={ports.onChooseNote} />
        )}
        {entry.kind === 'question' && entry.pending && ports.onPickSuggestion && (
          <EntrySuggestions suggestions={entry.suggestions} onPick={ports.onPickSuggestion} />
        )}
        {entry.kind === 'error' && entry.retryable && ports.onRetry && (
          <button
            className="tyto-entry-retry"
            aria-label="Retry transcription"
            onClick={ports.onRetry}
          >
            Retry
          </button>
        )}
      </div>
      {weight === 'reply' && (
        <CopyButton className="tyto-entry-copy" label="Copy entry" textFn={() => text} />
      )}
    </div>
  )
}
