interface CommandQueryProps {
  query: string
  onInput: (query: string) => void
}

export const CommandQuery = ({ query, onInput }: CommandQueryProps) => (
  <label className="tyto-setting">
    Find a command
    <input
      type="search"
      aria-label="Find a command"
      value={query}
      onInput={(event) => onInput(event.currentTarget.value)}
    />
  </label>
)
