import { describe, expect, it } from 'vitest'
import { JudgeFindings } from '../judge-findings.mjs'

const RULES = ['Naming: Methods']
const aFinding = (line, rule = 'Naming: Methods') => ({
  line,
  rule,
  reason: 'r',
  confidence: 'high',
})
const MODIFIED = { path: 'src/a.ts', status: 'modified', changedLines: [3] }

describe('JudgeFindings', () => {
  describe('screen', () => {
    describe('a modified file', () => {
      it('keeps a finding on a changed line', () => {
        expect(JudgeFindings.screen([aFinding(3)], MODIFIED, 10, RULES)).toEqual({
          kept: [aFinding(3)],
          dropped: [],
        })
      })

      it('drops a finding on an untouched line, with that reason', () => {
        expect(JudgeFindings.screen([aFinding(4)], MODIFIED, 10, RULES)).toEqual({
          kept: [],
          dropped: [{ finding: aFinding(4), reason: 'line 4 is not one the change touched' }],
        })
      })
    })

    it('keeps a finding on any line of an added file', () => {
      const added = { path: 'src/b.ts', status: 'added', changedLines: [1, 2] }

      expect(JudgeFindings.screen([aFinding(9)], added, 10, RULES).kept).toEqual([aFinding(9)])
    })

    it('drops a finding past the last line', () => {
      expect(JudgeFindings.screen([aFinding(11)], MODIFIED, 10, RULES).dropped).toEqual([
        { finding: aFinding(11), reason: "line 11 is past the file's last line, 10" },
      ])
    })

    it('drops a rule the rubric does not have', () => {
      expect(JudgeFindings.screen([aFinding(3, 'Style')], MODIFIED, 10, RULES).dropped).toEqual([
        { finding: aFinding(3, 'Style'), reason: 'the rubric has no rule Style' },
      ])
    })
  })
})
