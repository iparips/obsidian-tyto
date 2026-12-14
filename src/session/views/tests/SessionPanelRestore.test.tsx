import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/preact'
import { SessionPanelHarness } from '../../../testUtils/session-panel-harness'

describe('SessionPanel', () => {
  let harness: SessionPanelHarness

  beforeEach(() => {
    vi.clearAllMocks()
    harness = new SessionPanelHarness()
  })

  describe('when a session is restored', () => {
    it('renders the restored entries when a session is restored', () => {
      harness.render({ entries: [{ kind: 'user', text: 'add a heading' }] })

      expect(screen.getByText('add a heading')).toBeTruthy()
    })

    it('renders no entries when a session is built rather than restored', () => {
      harness.render()

      expect(screen.queryByText('add a heading')).toBeNull()
    })

    it('says the session was restored when a record came back', () => {
      harness.render({
        entries: [
          { kind: 'user', text: 'add a heading' },
          { kind: 'restored', text: 'Session restored from 2026-09-11 14:32 AEST.' },
        ],
      })

      expect(screen.getByText('Session restored from 2026-09-11 14:32 AEST.')).toBeTruthy()
    })

    it('opens in the idle phase whatever phase was stored', () => {
      harness.render({ entries: [{ kind: 'user', text: 'add a heading' }] })

      expect(screen.getByRole('button', { name: 'Record' })).toBeTruthy()
    })
  })

  describe('when a restored session held a pending question', () => {
    beforeEach(() => {
      harness.render({
        entries: [{ kind: 'question', pending: true, suggestions: ['yes'], text: 'go ahead?' }],
      })
    })

    it('keeps the question text when the question was never answered', () => {
      expect(screen.getByText('go ahead?')).toBeTruthy()
    })

    it('drops the suggestions when the question was never answered', () => {
      expect(screen.queryByRole('button', { name: 'yes' })).toBeNull()
    })
  })

  describe('when a restored session held a pending choice', () => {
    beforeEach(() => {
      harness.render({
        entries: [
          { kind: 'choice', candidates: ['a.md', 'b.md'], pending: true, text: 'which note' },
        ],
      })
    })

    it('says the turn ended when the choice was never made', () => {
      expect(screen.getByText('The turn ended before you picked a note')).toBeTruthy()
    })

    it('offers no rows when the choice was never made', () => {
      expect(screen.queryByRole('button', { name: 'a.md' })).toBeNull()
    })
  })
})
