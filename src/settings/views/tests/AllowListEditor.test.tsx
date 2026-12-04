import { beforeEach, describe, expect, it, type Mock, vi } from 'vitest'
import { render, screen } from '@testing-library/preact'
import userEvent from '@testing-library/user-event'
import { AllowListEditor } from '../AllowListEditor'
import { ObsidianCommandSearch } from '../../../commands/obsidian-command-search'
import { AllowList } from '../../../commands/allow-list'
import { AllowedObsidianCommand } from '../../../commands/models/allowed-obsidian-command'
import { FakeCommandRegistry } from '../../../testUtils/fake-command-registry'

describe('AllowListEditor', () => {
  let registry: FakeCommandRegistry
  let onChange: Mock<(entries: string[]) => void>

  beforeEach(() => {
    vi.clearAllMocks()
    onChange = vi.fn()
    registry = new FakeCommandRegistry().withCommand('daily-notes', 'Open today')
  })

  const renderEditor = (entries: string[], resolved: AllowedObsidianCommand[] = []) =>
    render(
      <AllowListEditor
        entries={entries}
        search={new ObsidianCommandSearch(registry.asRegistry(), new AllowList(entries))}
        resolved={resolved}
        onChange={onChange}
      />,
    )

  describe('when the surfaces are composed', () => {
    it('shows an entry the picker added in the text field, so the two agree', () => {
      renderEditor(['daily-notes'])

      expect((screen.getByLabelText('Allowed commands') as HTMLTextAreaElement).value).toBe(
        'daily-notes',
      )
    })

    it('renders the picker above the list when settings open', () => {
      renderEditor([])

      expect(screen.getByLabelText('Find a command')).toBeDefined()
    })

    it('publishes the picked id when a searched command is chosen', async () => {
      renderEditor([])

      await userEvent.click(screen.getByLabelText('Find a command'))
      await userEvent.paste('today')
      await userEvent.click(screen.getByRole('button', { name: /Open today/ }))

      expect(onChange).toHaveBeenCalledWith(['daily-notes'])
    })
  })

  describe('when the entries resolve to commands', () => {
    const resolved = [
      new AllowedObsidianCommand('daily-notes', 'Open today'),
      new AllowedObsidianCommand('daily-notes:goto-prev', 'Open previous'),
    ]

    it('counts what the entries reach when they resolve', () => {
      renderEditor(['daily-notes:*'], resolved)

      expect(screen.getByText('Reaches 2 commands')).toBeDefined()
    })

    it('names each resolved command when the section is expanded', () => {
      renderEditor(['daily-notes:*'], resolved)

      expect(screen.getByLabelText('Resolved commands').textContent).toContain('Open today')
    })

    it('shows the id beside each resolved name when the section is expanded', () => {
      renderEditor(['daily-notes:*'], resolved)

      expect(screen.getByLabelText('Resolved commands').textContent).toContain(
        'daily-notes:goto-prev',
      )
    })

    it('collapses the section by default, so entries stay the setting', () => {
      const { container } = renderEditor(['daily-notes:*'], resolved)

      expect(container.querySelector('details')?.hasAttribute('open')).toBe(false)
    })

    it('says one command in the singular when a single entry resolves', () => {
      renderEditor(['daily-notes'], [new AllowedObsidianCommand('daily-notes', 'Open today')])

      expect(screen.getByText('Reaches 1 command')).toBeDefined()
    })
  })

  describe('when the picker adds to what is already typed', () => {
    it('appends the chosen id to the entries the field holds', async () => {
      renderEditor(['shopping:add'])

      await userEvent.click(screen.getByLabelText('Find a command'))
      await userEvent.paste('today')
      await userEvent.click(screen.getByRole('button', { name: /Open today/ }))

      expect(onChange).toHaveBeenCalledWith(['shopping:add', 'daily-notes'])
    })
  })
})
