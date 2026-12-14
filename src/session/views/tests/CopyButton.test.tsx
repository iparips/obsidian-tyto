import { afterEach, beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/preact'
import { CopyButton } from '../CopyButton'

describe('CopyButton', () => {
  let writeText: Mock<(text: string) => Promise<void>>

  beforeEach(() => {
    vi.useFakeTimers()
    writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  const clickCopy = async () => {
    render(<CopyButton className="tyto-copy" label="Copy entry" textFn={() => 'the reply'} />)
    await act(async () => {
      fireEvent.click(screen.getByRole('button'))
    })
  }

  it('copies the text and reads Copied when the clipboard accepts it', async () => {
    await clickCopy()

    expect(writeText).toHaveBeenCalledWith('the reply')
    expect(screen.getByRole('button').getAttribute('aria-label')).toBe('Copied')
  })

  it('reads its label again 1500 ms after copying', async () => {
    await clickCopy()

    act(() => {
      vi.advanceTimersByTime(1500)
    })

    expect(screen.getByRole('button').getAttribute('aria-label')).toBe('Copy entry')
  })

  it('keeps its label when the clipboard refuses', async () => {
    writeText.mockRejectedValue(new Error('not allowed'))

    await clickCopy()

    expect(screen.getByRole('button').getAttribute('aria-label')).toBe('Copy entry')
  })
})
