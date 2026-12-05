import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/preact'
import { HistoryTurn } from '../HistoryTurn'

describe('HistoryTurn', () => {
  describe('when a spoken turn waited on providers', () => {
    it('counts the transcription in the progress header', () => {
      const { container } = render(
        <HistoryTurn
          turn={{
            kind: 'turn',
            target: null,
            entries: [
              { kind: 'user', text: 'add milk', transcriptionMs: 6000 },
              {
                kind: 'progress',
                lines: [],
                spend: { used: 4, budget: 20 },
                wait: { calls: 4, waitedMs: 94_000 },
              },
            ],
          }}
        />,
      )

      expect(container.querySelector('summary')?.textContent).toBe(
        '4 of 20 steps used, waited 1 m 40 s across 5 calls',
      )
    })
  })
})
