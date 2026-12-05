// An interface rather than a class, so the engine can supply one without
// constructing a model type outside src/wiring.
export interface TurnBudget {
  readonly callsLeft: number
  readonly allowance: number
  readonly batchedCallCost: number
  readonly runningLow: boolean
}
