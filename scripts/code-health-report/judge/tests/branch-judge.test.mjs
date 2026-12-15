import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS } from '../../runner/report-config.mjs'
import { BranchJudge } from '../branch-judge.mjs'
import { ClaudeCallOutcomes } from '../claude-call-outcomes.mjs'

const SKILL = '# Naming\n\n## Methods\n'
const INIT = {
  claudeCodeVersion: '2.1.347',
  tools: ['StructuredOutput'],
  mcpServers: [],
  plugins: [],
  apiKeySource: 'none',
}
const aFinding = (line) => ({ line, rule: 'Naming: Methods', reason: 'r', confidence: 'high' })
const anAnswer = (findings = [], contextTokens = 1338) =>
  ClaudeCallOutcomes.ofAnswer({
    findings,
    model: 'claude-opus-5-5',
    contextTokens,
    seconds: 1,
    init: INIT,
  })
const aFailure = (reason) => ClaudeCallOutcomes.ofFailure({ reason, detail: '', seconds: 1 })
const aChangedFile = (path, changedLines) => ({
  path,
  status: 'modified',
  diff: 'diff\n',
  changedLines,
})

describe('BranchJudge', () => {
  describe('judge', () => {
    let root
    let events
    let factoryOptions

    const write = (path, text) => {
      mkdirSync(dirname(join(root, path)), { recursive: true })
      writeFileSync(join(root, path), text)
    }
    // Each path answers from its own queue, in order.
    const aFactory = (queues) => (options) => {
      factoryOptions = options
      return {
        ask: async (prompt) => {
          const path = prompt.split('\n')[0].slice('Path: '.length)
          events.push(`start ${path}`)
          await new Promise((resolve) => setTimeout(resolve, 1))
          events.push(`end ${path}`)
          return queues[path].shift()
        },
        describeCommand: () => ({ argv: ['claude', '-p'], workDir: options.workDir }),
      }
    }
    const judge = (queues, files, env = { CODE_HEALTH_RUBRIC_DIR: join(root, 'skill') }) =>
      new BranchJudge(aFactory(queues)).judge({
        changeSet: { baseRevision: 'origin/main', mergeBase: 'abc1234', files },
        settings: { ...DEFAULT_SETTINGS, testFiles: [] },
        root,
        out: 'reports',
        env,
        logFile: join(root, 'judge.log'),
      })
    const readFindings = () =>
      JSON.parse(readFileSync(join(root, 'reports/judge/findings.json'), 'utf8'))
    const readLog = () => readFileSync(join(root, 'judge.log'), 'utf8')

    beforeEach(() => {
      root = mkdtempSync(join(tmpdir(), 'branch-judge-'))
      events = []
      factoryOptions = null
      write('skill/SKILL.md', SKILL)
      write('judge.log', '')
      write('src/a.ts', 'a1\na2\na3\n')
      write('src/b.ts', 'b1\nb2\n')
    })

    afterEach(() => {
      rmSync(root, { recursive: true, force: true })
    })

    describe('when every file answers', () => {
      const files = () => [aChangedFile('src/a.ts', [1, 2]), aChangedFile('src/b.ts', [1])]

      it("writes findings.json with each file's kept findings, the model, the rubric hash and the skipped files", async () => {
        await judge({ 'src/a.ts': [anAnswer([aFinding(2)])], 'src/b.ts': [anAnswer()] }, files())

        expect(readFindings()).toEqual({
          baseRevision: 'origin/main',
          mergeBase: 'abc1234',
          requestedModel: 'claude-opus-5-5',
          model: 'claude-opus-5-5',
          rubricHash: expect.stringMatching(/^[0-9a-f]{12}$/),
          judged: [
            { path: 'src/a.ts', findings: [aFinding(2)] },
            { path: 'src/b.ts', findings: [] },
          ],
          skipped: [],
        })
      })

      it('writes the system prompt the factory was given', async () => {
        await judge({ 'src/a.ts': [anAnswer()], 'src/b.ts': [anAnswer()] }, files())

        expect([
          factoryOptions.systemPromptFile,
          readFileSync(factoryOptions.systemPromptFile, 'utf8').endsWith(
            `=== SKILL.md\n\n${SKILL}`,
          ),
        ]).toEqual([join(root, 'reports/judge/system-prompt.md'), true])
      })

      it('asks the first file before any other starts', async () => {
        await judge({ 'src/a.ts': [anAnswer()], 'src/b.ts': [anAnswer()] }, files())

        expect(events).toEqual(['start src/a.ts', 'end src/a.ts', 'start src/b.ts', 'end src/b.ts'])
      })

      it('removes the working folder', async () => {
        await judge({ 'src/a.ts': [anAnswer()], 'src/b.ts': [anAnswer()] }, files())

        expect(existsSync(factoryOptions.workDir)).toBe(false)
      })
    })

    it('keeps the findings of a file that fails then answers, and the log records both attempts', async () => {
      await judge({ 'src/a.ts': [aFailure('exit 1'), anAnswer([aFinding(1)])] }, [
        aChangedFile('src/a.ts', [1]),
      ])

      expect([
        readFindings().judged,
        readLog()
          .split('\n')
          .filter((line) => line.startsWith('src/a.ts attempt')),
      ]).toEqual([
        [{ path: 'src/a.ts', findings: [aFinding(1)] }],
        [
          'src/a.ts attempt 1: 1.0s, failed: exit 1',
          'src/a.ts attempt 2: 1.0s, exit 0, context 1338 tokens, model claude-opus-5-5, 1 findings answered',
        ],
      ])
    })

    describe('when a file fails twice', () => {
      const run = () =>
        judge(
          {
            'src/a.ts': [anAnswer()],
            'src/b.ts': [aFailure('stopped after 300s'), aFailure('exit 1')],
          },
          [aChangedFile('src/a.ts', [1]), aChangedFile('src/b.ts', [1])],
        )

      it('throws naming the file and its failure reason', async () => {
        await expect(run()).rejects.toThrow('could not judge 1 of 2 files: src/b.ts (exit 1)')
      })

      it('writes findings.json with the other files', async () => {
        await run().catch(() => {})

        expect(readFindings().judged).toEqual([{ path: 'src/a.ts', findings: [] }])
      })
    })

    it('throws naming CODE_HEALTH_RUBRIC_DIR when it is unset, and never builds a caller', async () => {
      await expect(judge({}, [aChangedFile('src/a.ts', [1])], {})).rejects.toThrow(
        'CODE_HEALTH_RUBRIC_DIR is not set',
      )
      expect(factoryOptions).toBeNull()
    })

    it('leaves a finding on an untouched line out of findings.json, and the log records the drop', async () => {
      await judge({ 'src/a.ts': [anAnswer([aFinding(3)])] }, [aChangedFile('src/a.ts', [1])])

      expect([readFindings().judged, readLog()]).toEqual([
        [{ path: 'src/a.ts', findings: [] }],
        expect.stringContaining(
          '  dropped: line 3, Naming: Methods: line 3 is not one the change touched',
        ),
      ])
    })

    it('judges every line of an untracked file as changed', async () => {
      await judge({ 'src/a.ts': [anAnswer([aFinding(3)])] }, [
        { path: 'src/a.ts', status: 'added', diff: null, changedLines: null },
      ])

      expect(readFindings().judged).toEqual([{ path: 'src/a.ts', findings: [aFinding(3)] }])
    })

    describe('the log', () => {
      beforeEach(async () => {
        await judge({ 'src/a.ts': [anAnswer([], 4242)] }, [aChangedFile('src/a.ts', [1])])
      })

      it("holds each file's context tokens", () => {
        expect(readLog()).toContain('context 4242 tokens')
      })

      it("holds each file's prompt", () => {
        expect(readLog()).toContain('== Prompts\n--- src/a.ts\nPath: src/a.ts\n')
      })

      it("holds the first answer's init fields", () => {
        expect(readLog()).toContain(
          '== Claude\nclaude_code_version: 2.1.347\ntools: StructuredOutput\nmcp_servers: none\nplugins: none\napiKeySource: none\n',
        )
      })
    })
  })

  describe('selectFiles', () => {
    const isTestFn = (path) => path.includes('.test.')

    it('judges 30 of 40 changed files and skips 10, naming the cap', () => {
      const files = Array.from({ length: 40 }, (_, index) =>
        aChangedFile(`src/f${String(index).padStart(2, '0')}.ts`, [1]),
      )

      const { judged, skipped } = BranchJudge.selectFiles(files, 30, isTestFn)

      expect([judged.length, skipped.length, skipped[0]]).toEqual([
        30,
        10,
        { path: 'src/f30.ts', reason: 'past the 30-file cap' },
      ])
    })

    it('ranks a test file with more changed lines after a source file', () => {
      const files = [aChangedFile('src/a.test.ts', [1, 2, 3]), aChangedFile('src/b.ts', [1])]

      expect(BranchJudge.selectFiles(files, 30, isTestFn).judged.map((file) => file.path)).toEqual([
        'src/b.ts',
        'src/a.test.ts',
      ])
    })

    it('ranks the source file with more changed lines first', () => {
      const files = [aChangedFile('src/a.ts', [1]), aChangedFile('src/b.ts', [1, 2])]

      expect(BranchJudge.selectFiles(files, 30, isTestFn).judged.map((file) => file.path)).toEqual([
        'src/b.ts',
        'src/a.ts',
      ])
    })

    it('skips a file with no changed lines without counting it toward the cap', () => {
      const files = [aChangedFile('src/a.ts', []), aChangedFile('src/b.ts', [1])]

      expect(BranchJudge.selectFiles(files, 1, isTestFn)).toEqual({
        judged: [aChangedFile('src/b.ts', [1])],
        skipped: [{ path: 'src/a.ts', reason: 'no changed lines' }],
      })
    })
  })
})
