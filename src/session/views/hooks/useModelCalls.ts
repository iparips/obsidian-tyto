import { useEffect, useState } from 'preact/hooks'
import { ModelCallReport } from '../../session-listeners'

export interface ModelCallPorts {
  onModelCall?(listener: (report: ModelCallReport) => void): () => void
}

// started counts calls begun this session, so each call is a new key
export interface ModelCallsSeen {
  started: number
  inFlight: boolean
}

// Held apart from the reducer, which stays free of time: the count keys on the
// call number, and nothing in a restored panel needs it.
export const useModelCalls = (ports: ModelCallPorts): ModelCallsSeen => {
  const [seen, setSeen] = useState<ModelCallsSeen>({ started: 0, inFlight: false })

  useEffect(
    () =>
      ports.onModelCall?.(({ inFlight }) =>
        setSeen((prior) => ({ started: inFlight ? prior.started + 1 : prior.started, inFlight })),
      ),
    [],
  )

  return seen
}
