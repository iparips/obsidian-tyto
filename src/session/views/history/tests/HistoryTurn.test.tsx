import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/preact'
import { HistoryTurn } from '../HistoryTurn'
import { aPanelTurn, aProgressEntry, aUserEntry } from '../../../../testUtils/panel-entries'

describe('HistoryTurn', () => {
  describe('when a spoken turn waited on providers', () => {
    it('counts the transcription in the progress header', () => {
      const { container } = render(
        <HistoryTurn
          turn={aPanelTurn([
            aUserEntry('add milk', 6000),
            {
              ...aProgressEntry(),
              spend: { used: 4, budget: 20 },
              wait: { calls: 4, waitedMs: 94_000 },
            },
          ])}
        />,
      )

      expect(container.querySelector('summary')?.textContent).toBe(
        '4 of 20 steps used, waited 1 m 40 s across 5 calls',
      )
    })
  })
})
