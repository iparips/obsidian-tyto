import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/preact'
import { HistoryList } from '../HistoryList'
import { PanelEntry } from '../../../models/panel-state'
import { ModelCallsSeen } from '../../hooks/useModelCalls'

describe('HistoryList', () => {
  const entries: PanelEntry[] = [{ kind: 'user', text: 'do the thing' }]
  const noCallInFlight: ModelCallsSeen = { started: 0, inFlight: false }

  describe('when a turn is running', () => {
    it('renders the pending line after the entries', () => {
      const { container } = render(
        <HistoryList entries={entries} phase="thinking" modelCalls={noCallInFlight} />,
      )

      const rendered = container.querySelectorAll('.tyto-entry, .tyto-pending')

      expect(rendered[rendered.length - 1].className).toBe('tyto-pending')
    })

    it('renders the pending line when the history is empty', () => {
      render(<HistoryList entries={[]} phase="transcribing" modelCalls={noCallInFlight} />)

      expect(screen.getByLabelText('Turn in progress')).toBeDefined()
    })
  })

  describe('when no turn is running', () => {
    it('renders no pending line when the phase is idle', () => {
      render(<HistoryList entries={entries} phase="idle" modelCalls={noCallInFlight} />)

      expect(screen.queryByLabelText('Turn in progress')).toBeNull()
    })
  })
})
