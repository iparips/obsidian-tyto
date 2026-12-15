import { describe, expect, it } from 'vitest'
import { FileFindings } from '../file-findings.mjs'
import {
  aDeadCode,
  aDupes,
  aHealth,
  aHealthFinding,
  aHotspot,
  aHotspots,
  aJudgeFinding,
  aJudgeFindings,
  aSecurity,
  aSecurityFinding,
  anEslintMessage,
  anEslintReport,
} from './report-fixtures.mjs'

const ROOT = '/repo'

describe('FileFindings', () => {
  describe('fromHealth', () => {
    it('reads a health.json where fallow left out an empty large_functions', () => {
      const { large_functions: _omitted, ...health } = aHealth({ findings: [aHealthFinding()] })

      expect([...FileFindings.fromHealth(health).keys()]).toEqual(['src/alpha/one.ts'])
    })

    const messageOf = (finding) =>
      FileFindings.fromHealth(aHealth({ findings: [aHealthFinding(finding)] })).get(
        'src/alpha/one.ts',
      )[0].message

    it('names the value and the limit from summary for a cyclomatic finding', () => {
      expect(messageOf({ exceeded: 'cyclomatic', cyclomatic: 22 })).toBe('cyclomatic 22 (limit 20)')
    })

    it('names CRAP to one decimal and the limit for a crap finding', () => {
      expect(messageOf({ exceeded: 'crap', crap: 37.14 })).toBe('CRAP 37.1 (limit 30)')
    })

    it('names each limit reached for a combined exceeded', () => {
      expect(messageOf({ exceeded: 'all', cyclomatic: 22, cognitive: 16, crap: 30 })).toBe(
        'cyclomatic 22 (limit 20), cognitive 16 (limit 15), CRAP 30.0 (limit 30)',
      )
    })

    it('names an exceeded it does not know as fallow gives it', () => {
      expect(messageOf({ exceeded: 'file_lines' })).toBe('exceeded file_lines')
    })

    const ratioOf = (finding) =>
      FileFindings.fromHealth(aHealth({ findings: [aHealthFinding(finding)] })).get(
        'src/alpha/one.ts',
      )[0].overLimitRatio

    it('takes the larger ratio for a finding over two limits', () => {
      expect(ratioOf({ exceeded: 'both', cyclomatic: 22, cognitive: 30 })).toBe(2)
    })

    it('gives no ratio for an exceeded it does not know', () => {
      expect(ratioOf({ exceeded: 'file_lines' })).toBeNull()
    })

    it('makes a large function a finding naming its lines and the unit size limit', () => {
      const health = aHealth({
        largeFunctions: [{ path: 'src/alpha/one.ts', line: 3, name: 'build', line_count: 89 }],
      })

      expect(FileFindings.fromHealth(health)).toEqual(
        new Map([
          [
            'src/alpha/one.ts',
            [
              {
                line: 3,
                title: 'build',
                message: '89 lines (limit 60)',
                group: 'Large function',
                overLimitRatio: 89 / 60,
              },
            ],
          ],
        ]),
      )
    })

    it('carries each finding its function name and line', () => {
      const health = aHealth({ findings: [aHealthFinding({ name: 'reduce', line: 9 })] })

      expect(FileFindings.fromHealth(health)).toEqual(
        new Map([
          [
            'src/alpha/one.ts',
            [
              {
                line: 9,
                title: 'reduce',
                message: 'cyclomatic 5 (limit 20)',
                group: 'Over a limit',
                overLimitRatio: 0.25,
              },
            ],
          ],
        ]),
      )
    })
  })

  describe('fromDupes', () => {
    it('gives each instance file a finding listing the other instances as path:start-end', () => {
      const dupes = aDupes([
        [
          ['src/a.ts', 1, 8],
          ['src/b.ts', 10, 17],
        ],
      ])

      expect(FileFindings.fromDupes(dupes)).toEqual(
        new Map([
          [
            'src/a.ts',
            [
              {
                line: 1,
                title: 'lines 1-8',
                message: 'Also at src/b.ts:10-17',
                group: 'Clone group',
                overLimitRatio: null,
              },
            ],
          ],
          [
            'src/b.ts',
            [
              {
                line: 10,
                title: 'lines 10-17',
                message: 'Also at src/a.ts:1-8',
                group: 'Clone group',
                overLimitRatio: null,
              },
            ],
          ],
        ]),
      )
    })

    it('makes two instances in one file one finding there', () => {
      const dupes = aDupes([
        [
          ['src/a.ts', 1, 8],
          ['src/a.ts', 20, 27],
        ],
      ])

      expect(FileFindings.fromDupes(dupes)).toEqual(
        new Map([
          [
            'src/a.ts',
            [
              {
                line: 1,
                title: 'lines 1-8',
                message: 'Also at src/a.ts:20-27',
                group: 'Clone group',
                overLimitRatio: null,
              },
            ],
          ],
        ]),
      )
    })
  })

  describe('fromDeadCode', () => {
    it('gives an unused file no line', () => {
      const deadCode = aDeadCode({ files: ['src/a.ts'] })

      expect(FileFindings.fromDeadCode(deadCode)).toEqual(
        new Map([
          [
            'src/a.ts',
            [
              {
                line: null,
                title: '',
                message: 'Unused file',
                group: 'Unused file',
                overLimitRatio: null,
              },
            ],
          ],
        ]),
      )
    })

    it('names the export for an unused export and type', () => {
      const deadCode = aDeadCode({
        exports: [{ path: 'src/a.ts', line: 2, export_name: 'LIMIT' }],
        types: [{ path: 'src/a.ts', line: 5, export_name: 'Shape' }],
      })

      expect(FileFindings.fromDeadCode(deadCode)).toEqual(
        new Map([
          [
            'src/a.ts',
            [
              {
                line: 2,
                title: 'LIMIT',
                message: 'Unused export',
                group: 'Unused export',
                overLimitRatio: null,
              },
              {
                line: 5,
                title: 'Shape',
                message: 'Unused type',
                group: 'Unused type',
                overLimitRatio: null,
              },
            ],
          ],
        ]),
      )
    })

    it('names parent.member for an unused class member', () => {
      const deadCode = aDeadCode({
        members: [{ path: 'src/a.ts', line: 14, parent_name: 'Turn', member_name: 'cancel' }],
      })

      expect(FileFindings.fromDeadCode(deadCode)).toEqual(
        new Map([
          [
            'src/a.ts',
            [
              {
                line: 14,
                title: 'Turn.cancel',
                message: 'Unused class member',
                group: 'Unused class member',
                overLimitRatio: null,
              },
            ],
          ],
        ]),
      )
    })
  })

  describe('fromSecurity', () => {
    it('carries category, severity and evidence at its line', () => {
      const security = aSecurity([aSecurityFinding({ line: 3, severity: 'high' })])

      expect(FileFindings.fromSecurity(security)).toEqual(
        new Map([
          [
            'src/alpha/one.ts',
            [
              {
                line: 3,
                title: 'command-injection',
                message: 'Non-literal command',
                group: 'high',
                overLimitRatio: null,
              },
            ],
          ],
        ]),
      )
    })
  })

  describe('fromHotspots', () => {
    it('makes one finding per file, naming commits and trend', () => {
      const hotspots = aHotspots([aHotspot({ score: 41.5, commits: 6, trend: 'cooling' })])

      expect(FileFindings.fromHotspots(hotspots)).toEqual(
        new Map([
          [
            'src/alpha/one.ts',
            [
              {
                line: null,
                title: 'score 41.5',
                message: '6 commits, cooling',
                group: 'Hotspot',
                overLimitRatio: null,
              },
            ],
          ],
        ]),
      )
    })
  })

  describe('fromEslint', () => {
    it('makes the absolute filePath repo-relative', () => {
      const report = anEslintReport(ROOT, { 'src/a.ts': [anEslintMessage()] })

      expect([...FileFindings.fromEslint(report, ROOT).keys()]).toEqual(['src/a.ts'])
    })

    it('groups by ruleId', () => {
      const report = anEslintReport(ROOT, {
        'src/a.ts': [anEslintMessage({ ruleId: 'max-params', line: 2, message: 'Too many' })],
      })

      expect(FileFindings.fromEslint(report, ROOT).get('src/a.ts')).toEqual([
        {
          line: 2,
          title: 'max-params',
          message: 'Too many',
          group: 'max-params',
          overLimitRatio: null,
        },
      ])
    })

    const ratioOf = (message) =>
      FileFindings.fromEslint(
        anEslintReport(ROOT, { 'src/a.ts': [anEslintMessage({ message })] }),
        ROOT,
      ).get('src/a.ts')[0].overLimitRatio

    it('reads the ratio from a message naming its value and its maximum', () => {
      expect(ratioOf("Function 'run' has too many lines (25). Maximum allowed is 20.")).toBe(1.25)
    })

    it('gives no ratio for a message with no maximum', () => {
      expect(ratioOf('Prefer map or forEach.')).toBeNull()
    })

    it('groups a message with a null ruleId as parse error', () => {
      const report = anEslintReport(ROOT, {
        'src/a.ts': [anEslintMessage({ ruleId: null, line: 1, message: 'Unexpected token' })],
      })

      expect(FileFindings.fromEslint(report, ROOT).get('src/a.ts')).toEqual([
        {
          line: 1,
          title: 'parse error',
          message: 'Unexpected token',
          group: 'parse error',
          overLimitRatio: null,
        },
      ])
    })
  })

  describe('fromJudge', () => {
    it('makes a finding per judged finding under its path, naming its rule as the group', () => {
      const json = aJudgeFindings({
        judged: [
          {
            path: 'src/a.ts',
            findings: [
              aJudgeFinding({ line: 3, confidence: 'low' }),
              aJudgeFinding({ line: 9, rule: 'Comments', reason: 'r' }),
            ],
          },
        ],
      })

      expect(FileFindings.fromJudge(json)).toEqual(
        new Map([
          [
            'src/a.ts',
            [
              {
                line: 3,
                title: 'confidence low',
                group: 'Naming: Methods',
                message: 'fileNames is a noun, so it reads as data.',
                overLimitRatio: null,
              },
              {
                line: 9,
                title: 'confidence high',
                group: 'Comments',
                message: 'r',
                overLimitRatio: null,
              },
            ],
          ],
        ]),
      )
    })

    it('leaves a judged file with no findings out of the map', () => {
      const json = aJudgeFindings({ judged: [{ path: 'src/a.ts', findings: [] }] })

      expect(FileFindings.fromJudge(json)).toEqual(new Map())
    })
  })
})
