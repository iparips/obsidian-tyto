import { describe, expect, it } from 'vitest'
import { RefusalCounts } from '../refusal-counts'
import { REFUSAL_KINDS } from '../refusal-kinds'
import { aRecordedCall } from '../../run-record-builder'

const SKILLS_REASON = 'no skill in this vault is named x; this vault defines todo'
const countsByKind = (counts: RefusalCounts) => REFUSAL_KINDS.map((kind) => counts.getCount(kind))

describe('RefusalCounts', () => {
  describe('when calls carry two skills refusals and a plain result reading like one', () => {
    it('counts two skills and nothing else', () => {
      const counts = RefusalCounts.of([
        aRecordedCall('grep_notes', {}, SKILLS_REASON, true),
        aRecordedCall('glob_notes', {}, SKILLS_REASON, true),
        aRecordedCall('read_note', {}, 'anchor "x" not found in a.md', false),
      ])

      expect([countsByKind(counts), counts.getTotal()]).toEqual([[2, 0, 0, 0, 0], 2])
    })
  })

  describe('when no call is marked', () => {
    it('totals zero', () => {
      expect(RefusalCounts.of([aRecordedCall('read_note')]).getTotal()).toBe(0)
    })
  })

  describe('when two runs are summed', () => {
    it('adds each kind', () => {
      const first = RefusalCounts.of([aRecordedCall('grep_notes', {}, SKILLS_REASON, true)])
      const second = RefusalCounts.of([
        aRecordedCall('grep_notes', {}, SKILLS_REASON, true),
        aRecordedCall('open_note', {}, 'no tool named "x"', true),
      ])

      expect(countsByKind(RefusalCounts.sum([first, second]))).toEqual([2, 0, 0, 0, 1])
    })
  })
})
