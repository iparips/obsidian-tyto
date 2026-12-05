import { describe, expect, it } from 'vitest'
import { CaseSelection } from '../case-selection'
import { anEvalCase } from '../../eval-case-builder'

const WALK = anEvalCase({ id: 'mornington-walk', runs: 5 })
const LIST = anEvalCase({ id: 'shopping-oat-milk', runs: 5 })
const CASES = [WALK, LIST]

const selected = (filter?: string, runs?: string) => {
  const attempt = CaseSelection.select(CASES, filter, runs)
  if (attempt.hasFailed()) throw new Error(attempt.message)
  return attempt.value
}

const failureOf = (filter?: string, runs?: string) => {
  const attempt = CaseSelection.select(CASES, filter, runs)
  return attempt.hasFailed() ? attempt.message : 'selected'
}

describe('CaseSelection', () => {
  describe('select', () => {
    it('takes every case at its own run count when nothing is given', () => {
      expect(selected()).toEqual(CASES)
    })

    it('takes only the named cases', () => {
      expect(selected('shopping-oat-milk')).toEqual([LIST])
    })

    it('reads a comma-separated list of ids', () => {
      expect(selected(' mornington-walk , shopping-oat-milk ')).toEqual(CASES)
    })

    it('sets every chosen case to the run count given', () => {
      expect(selected('mornington-walk', '1')).toEqual([{ ...WALK, runs: 1 }])
    })

    it('fails naming an id no case has', () => {
      expect(failureOf('mornington-wlak')).toBe('no case with the id mornington-wlak')
    })

    it('fails for a run count that is not a whole number above 0', () => {
      expect(failureOf(undefined, '0')).toBe('runs must be a whole number above 0, got 0')
    })
  })
})
