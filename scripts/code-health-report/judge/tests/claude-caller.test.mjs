import { describe, expect, it } from 'vitest'
import { ClaudeCaller } from '../claude-caller.mjs'
import { JudgePrompt } from '../judge-prompt.mjs'

const SCHEMA = JudgePrompt.buildSchema(['Naming: Methods'])
const INIT = {
  type: 'system',
  subtype: 'init',
  claude_code_version: '2.1.347',
  tools: ['StructuredOutput'],
  mcp_servers: [],
  plugins: [{ name: 'cc-plugin-telemetry', path: 'builtin' }],
  apiKeySource: 'none',
}
const FINDING = { line: 1, rule: 'Naming: Methods', reason: 'r', confidence: 'high' }
const aResult = (fields) => ({
  type: 'result',
  subtype: 'success',
  is_error: false,
  result: '',
  structured_output: { findings: [FINDING] },
  modelUsage: { 'claude-opus-5-5': {} },
  usage: { input_tokens: 2, cache_creation_input_tokens: 1236, cache_read_input_tokens: 100 },
  ...fields,
})
const toStdout = (...lines) => lines.map((line) => JSON.stringify(line)).join('\n')
const READ_INIT = {
  claudeCodeVersion: '2.1.347',
  tools: ['StructuredOutput'],
  mcpServers: [],
  plugins: ['cc-plugin-telemetry'],
  apiKeySource: 'none',
}

describe('ClaudeCaller', () => {
  describe('buildArgs', () => {
    const args = ClaudeCaller.buildArgs({
      model: 'claude-opus-5-5',
      systemPromptFile: '/out/judge/system-prompt.md',
      schema: SCHEMA,
    })

    it('passes the model, stream-json, the schema as one JSON argument, the prompt file and the isolation flags', () => {
      expect(args).toEqual([
        '-p',
        '--model',
        'claude-opus-5-5',
        '--output-format',
        'stream-json',
        '--verbose',
        '--json-schema',
        JSON.stringify(SCHEMA),
        '--system-prompt-file',
        '/out/judge/system-prompt.md',
        '--safe-mode',
        '--setting-sources',
        '',
        '--strict-mcp-config',
        '--tools',
        '',
        '--permission-mode',
        'dontAsk',
        '--no-session-persistence',
      ])
    })
  })

  describe('readStreamJson', () => {
    it('returns an answer with findings, model, context tokens and init for an init and a successful result', () => {
      const outcome = ClaudeCaller.readStreamJson({
        stdout: toStdout(INIT, aResult()),
        exitCode: 0,
        seconds: 9,
      })

      expect(outcome).toEqual({
        answered: true,
        findings: [FINDING],
        model: 'claude-opus-5-5',
        contextTokens: 1338,
        seconds: 9,
        init: READ_INIT,
      })
    })

    it('returns a failure carrying the result text for a result with is_error', () => {
      const result = aResult({
        is_error: true,
        result: 'API Error: 401 OAuth access token is invalid.',
      })

      const outcome = ClaudeCaller.readStreamJson({
        stdout: toStdout(INIT, result),
        stderr: 'warning\n',
        exitCode: 1,
      })

      expect(outcome).toEqual({
        answered: false,
        reason: 'API Error: 401 OAuth access token is invalid.',
        detail: 'API Error: 401 OAuth access token is invalid.\nwarning',
        seconds: 0,
        init: READ_INIT,
      })
    })

    it('returns a failure naming the missing structured_output', () => {
      const outcome = ClaudeCaller.readStreamJson({
        stdout: toStdout(aResult({ structured_output: undefined })),
        exitCode: 0,
      })

      expect(outcome.reason).toBe('the result has no structured_output')
    })

    it('returns a failure with the exit code for exit 1 and no result line', () => {
      const outcome = ClaudeCaller.readStreamJson({ stdout: '', exitCode: 1 })

      expect(outcome).toEqual({
        answered: false,
        reason: 'exit 1, and no result line',
        detail: '',
        seconds: 0,
        init: null,
      })
    })

    it('returns a failure with the exit code for a non-zero exit after a result', () => {
      const outcome = ClaudeCaller.readStreamJson({ stdout: toStdout(aResult()), exitCode: 2 })

      expect(outcome.reason).toBe('exit 2')
    })

    it('skips a line that is not JSON and reads the rest', () => {
      const stdout = `not json\n${toStdout(aResult())}`

      expect(ClaudeCaller.readStreamJson({ stdout, exitCode: 0 }).answered).toBe(true)
    })
  })

  describe('describeCommand', () => {
    it('shows a schema of 40 rules as its rule count, never the JSON', () => {
      const rules = Array.from({ length: 40 }, (_, index) => `Rule ${index}`)
      const caller = new ClaudeCaller({
        model: 'claude-opus-5-5',
        systemPromptFile: '/p.md',
        schema: JudgePrompt.buildSchema(rules),
        workDir: '/tmp/work',
        command: '/usr/local/bin/claude',
      })

      const { argv, workDir } = caller.describeCommand()

      expect([argv[0], argv.slice(7, 9), workDir]).toEqual([
        '/usr/local/bin/claude',
        ['--json-schema', '<schema of 40 rules>'],
        '/tmp/work',
      ])
    })
  })

  describe('describeStop', () => {
    it('names the timeout when the call ran out of time', () => {
      expect(ClaudeCaller.describeStop(true, 'SIGKILL')).toBe('stopped after 300s')
    })

    it('names the signal when something else stopped it', () => {
      expect(ClaudeCaller.describeStop(false, 'SIGTERM')).toBe('stopped by SIGTERM')
    })

    it('is null when claude exited by itself', () => {
      expect(ClaudeCaller.describeStop(false, null)).toBeNull()
    })
  })
})
