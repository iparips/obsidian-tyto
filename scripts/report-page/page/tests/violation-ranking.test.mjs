import { describe, expect, it } from 'vitest'
import { CATEGORIES } from '../../categories.mjs'
import { ViolationRanking } from '../violation-ranking.mjs'

const category = (id) => CATEGORIES.find((entry) => entry.id === id)
const ESLINT = category('eslint')
const aFinding = (group, line, overLimitRatio = null) => ({
  line,
  title: group,
  message: 'm',
  group,
  overLimitRatio,
})
const linesOf = (ranked) => ranked.map(({ finding }) => finding.line)

describe('ViolationRanking', () => {
  describe('rank', () => {
    describe('an ESLint file', () => {
      it('gives a group of 2 the moderate band and a lone warning none', () => {
        const lone = aFinding('naming', 1)
        const pairFirst = aFinding('max-params', 2)
        const pairSecond = aFinding('max-params', 3)

        expect(ViolationRanking.rank([lone, pairFirst, pairSecond], ESLINT, 'moderate')).toEqual([
          { finding: pairFirst, band: 'moderate' },
          { finding: pairSecond, band: 'moderate' },
          { finding: lone, band: 'none' },
        ])
      })

      it('puts the larger group first within a band', () => {
        const findings = [
          aFinding('max-params', 1),
          aFinding('max-params', 2),
          aFinding('max-depth', 3),
          aFinding('max-depth', 4),
          aFinding('max-depth', 5),
        ]

        expect(linesOf(ViolationRanking.rank(findings, ESLINT, 'high'))).toEqual([3, 4, 5, 1, 2])
      })

      it("breaks a size tie by the group's largest ratio", () => {
        const findings = [aFinding('max-params', 1, 1.25), aFinding('max-lines', 2, 1.5)]

        expect(linesOf(ViolationRanking.rank(findings, ESLINT, 'none'))).toEqual([2, 1])
      })

      it('breaks a remaining tie by rule name', () => {
        const findings = [aFinding('max-params', 1), aFinding('complexity', 2)]

        expect(linesOf(ViolationRanking.rank(findings, ESLINT, 'none'))).toEqual([2, 1])
      })

      it("orders a group's findings by ratio, then line, with no ratio as 0", () => {
        const findings = [
          aFinding('max-lines-per-function', 9, 1.1),
          aFinding('max-lines-per-function', 4),
          aFinding('max-lines-per-function', 2),
          aFinding('max-lines-per-function', 7, 1.6),
        ]

        expect(linesOf(ViolationRanking.rank(findings, ESLINT, 'moderate'))).toEqual([7, 9, 2, 4])
      })
    })

    describe('a security file', () => {
      it('puts a critical finding before a high one, and medium before low', () => {
        const findings = [
          aFinding('low', 1),
          aFinding('high', 2),
          aFinding('medium', 3),
          aFinding('critical', 4),
        ]

        expect(ViolationRanking.rank(findings, category('security'), 'high')).toEqual([
          { finding: findings[3], band: 'high' },
          { finding: findings[1], band: 'high' },
          { finding: findings[2], band: 'moderate' },
          { finding: findings[0], band: 'moderate' },
        ])
      })
    })

    describe('a complexity file', () => {
      it('gives every group the high band', () => {
        const overLimit = aFinding('Over a limit', 1, 1.1)
        const large = aFinding('Large function', 2, 1.5)

        expect(ViolationRanking.rank([overLimit, large], category('complexity'), 'high')).toEqual([
          { finding: large, band: 'high' },
          { finding: overLimit, band: 'high' },
        ])
      })
    })

    describe('a hotspots file', () => {
      it("gives its finding the file's band", () => {
        const hotspot = aFinding('Hotspot', null)

        expect(ViolationRanking.rank([hotspot], category('hotspots'), 'moderate')).toEqual([
          { finding: hotspot, band: 'moderate' },
        ])
      })
    })
  })
})
