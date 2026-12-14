import { SearchResults } from '../../commands/models/search-results'
import { CommandMatchRow } from './CommandMatchRow'

interface CommandMatchesProps {
  results: SearchResults
  onAdd: (commandId: string) => void
}

export const CommandMatches = ({ results, onAdd }: CommandMatchesProps) => (
  <>
    <ul className="tyto-command-matches" aria-label="Matching commands">
      {results.matches.map((match) => (
        <CommandMatchRow key={match.command.id} match={match} onAdd={onAdd} />
      ))}
    </ul>
    {results.overflowed && (
      <p className="tyto-settings-note">
        More commands matched than are shown. Type more to narrow the list.
      </p>
    )}
  </>
)
