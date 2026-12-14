import { useState } from 'preact/hooks'
import { ObsidianCommandSearch } from '../../commands'
import { CommandMatches } from './CommandMatches'
import { CommandQuery } from './CommandQuery'

export interface CommandPickerProps {
  entries: readonly string[]
  search: ObsidianCommandSearch
  onChange: (entries: string[]) => void
}

// Nothing renders before a query is typed: a vault offers several hundred
// commands, so the query is what makes the list finite (FR1, FR4).
export const CommandPicker = ({ entries, search, onChange }: CommandPickerProps) => {
  const [query, setQuery] = useState('')
  const results = search.matching(query)

  // Clearing the query closes the results: the pick is made, and a list left
  // open over the entries it just changed hides the outcome.
  const add = (commandId: string) => {
    setQuery('')
    onChange([...entries, commandId])
  }

  return (
    <div className="tyto-command-picker">
      <CommandQuery query={query} onInput={setQuery} />
      <CommandMatches results={results} onAdd={add} />
    </div>
  )
}
