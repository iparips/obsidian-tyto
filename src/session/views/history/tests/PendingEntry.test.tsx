import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen } from '@testing-library/preact'
import { PendingEntry } from '../PendingEntry'
import { ModelCallsSeen } from '../../hooks/useModelCalls'

describe('PendingEntry', () => {
  const noCallInFlight: ModelCallsSeen = { started: 0, inFlight: false }
  const callInFlight: ModelCallsSeen = { started: 1, inFlight: true }

  const pendingLine = () => screen.getByLabelText('Turn in progress').textContent

  describe('when a turn is waiting', () => {
    it('names the transcribing wait when the phase is transcribing', () => {
      render(<PendingEntry phase="transcribing" modelCalls={noCallInFlight} />)

      expect(pendingLine()).toBe('Transcribing…')
    })

    it('names the thinking wait when the phase is thinking', () => {
      render(<PendingEntry phase="thinking" modelCalls={noCallInFlight} />)

      expect(pendingLine()).toBe('Thinking…')
    })
  })

  describe('when nothing is waiting', () => {
    it('renders nothing when the phase is recording', () => {
      render(<PendingEntry phase="recording" modelCalls={noCallInFlight} />)

      expect(screen.queryByLabelText('Turn in progress')).toBeNull()
    })

    it('renders nothing when the phase is idle', () => {
      render(<PendingEntry phase="idle" modelCalls={noCallInFlight} />)

      expect(screen.queryByLabelText('Turn in progress')).toBeNull()
    })
  })

  describe('when the wait is counted', () => {
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'performance'] })
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    const waitSeconds = (seconds: number) =>
      act(() => {
        vi.advanceTimersByTime(seconds * 1000)
      })

    describe('when thinking with a call in flight', () => {
      it('shows the line alone under 3 seconds', () => {
        render(<PendingEntry phase="thinking" modelCalls={callInFlight} />)

        waitSeconds(2)

        expect(pendingLine()).toBe('Thinking…')
      })

      it('shows the line and the seconds from 3 seconds', () => {
        render(<PendingEntry phase="thinking" modelCalls={callInFlight} />)

        waitSeconds(3)

        expect(pendingLine()).toBe('Thinking… 3 s')
      })
    })

    describe('when thinking with no call in flight', () => {
      it('shows the line with no count', () => {
        render(<PendingEntry phase="thinking" modelCalls={noCallInFlight} />)

        waitSeconds(5)

        expect(pendingLine()).toBe('Thinking…')
      })
    })

    describe('when transcribing for 4 seconds', () => {
      it('shows Transcribing… 4 s', () => {
        render(<PendingEntry phase="transcribing" modelCalls={noCallInFlight} />)

        waitSeconds(4)

        expect(pendingLine()).toBe('Transcribing… 4 s')
      })
    })

    describe('when cancelling with a call in flight', () => {
      it('shows Stopping… with no count', () => {
        render(<PendingEntry phase="cancelling" modelCalls={callInFlight} />)

        waitSeconds(5)

        expect(pendingLine()).toBe('Stopping…')
      })
    })
  })
})
