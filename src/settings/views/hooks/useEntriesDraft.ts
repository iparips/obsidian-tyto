import { useEffect, useState } from 'preact/hooks'
import { AllowList } from '../../../commands'

export interface EntriesDraft {
  draft: string
  errors: readonly string[]
  publishFn: (text: string) => void
  validateFn: () => void
}

export const useEntriesDraft = (
  entries: readonly string[],
  onChange: (entries: string[]) => void,
): EntriesDraft => {
  // The draft holds what the user typed, blank lines and all. Settings store a
  // trimmed array, so without this a newline is stripped as soon as it is typed
  // and a second entry cannot be started.
  const [draft, setDraft] = useState(entries.join('\n'))
  const [errors, setErrors] = useState<readonly string[]>([])

  // The picker writes entries too, so the draft follows settings when they
  // change underneath it.
  useEffect(() => setDraft(entries.join('\n')), [entries])

  const publishFn = (text: string) => {
    setDraft(text)
    onChange(entriesOf(text))
  }

  // Validated on blur, not per keystroke: a half-typed entry is invalid on its
  // way to being valid, and saying so mid-word is noise.
  const validateFn = () => setErrors(errorsOf(entriesOf(draft)))

  return { draft, errors, publishFn, validateFn }
}

const entriesOf = (value: string): string[] =>
  value
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)

const errorsOf = (entries: readonly string[]): string[] =>
  entries
    .map((entry) => AllowList.validate(entry))
    .filter((error): error is string => error !== null)
