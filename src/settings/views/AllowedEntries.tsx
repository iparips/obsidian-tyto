import { useEntriesDraft } from './hooks/useEntriesDraft'

export interface AllowedEntriesProps {
  entries: readonly string[]
  onChange: (entries: string[]) => void
}

// One entry per line. A textarea adds, edits, removes and reorders with no
// per-row controls, which a list of inputs needed one of each for.
export const AllowedEntries = ({ entries, onChange }: AllowedEntriesProps) => {
  const { draft, errors, publishFn, validateFn } = useEntriesDraft(entries, onChange)

  return (
    <label className="tyto-allowed-entries">
      Allowed commands
      <textarea
        aria-label="Allowed commands"
        rows={4}
        value={draft}
        onInput={(event) => publishFn(event.currentTarget.value)}
        onBlur={validateFn}
      />
      {errors.length > 0 && (
        <p className="tyto-settings-error" role="alert">
          {errors.join('; ')}
        </p>
      )}
    </label>
  )
}
