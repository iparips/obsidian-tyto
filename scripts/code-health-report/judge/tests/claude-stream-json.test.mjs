import { describe, expect, it } from 'vitest'
import { ClaudeStreamJson } from '../claude-stream-json.mjs'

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

describe('ClaudeStreamJson', () => {
  describe('read', () => {
    it('returns an answer with findings, model, context tokens and init for an init and a successful result', () => {
      const outcome = ClaudeStreamJson.read({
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

      const outcome = ClaudeStreamJson.read({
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
      const outcome = ClaudeStreamJson.read({
        stdout: toStdout(aResult({ structured_output: undefined })),
        exitCode: 0,
      })

      expect(outcome.reason).toBe('the result has no structured_output')
    })

    it('returns a failure with the exit code for exit 1 and no result line', () => {
      const outcome = ClaudeStreamJson.read({ stdout: '', exitCode: 1 })

      expect(outcome).toEqual({
        answered: false,
        reason: 'exit 1, and no result line',
        detail: '',
        seconds: 0,
        init: null,
      })
    })

    it('returns a failure with the exit code for a non-zero exit after a result', () => {
      const outcome = ClaudeStreamJson.read({ stdout: toStdout(aResult()), exitCode: 2 })

      expect(outcome.reason).toBe('exit 2')
    })

    it('skips a line that is not JSON and reads the rest', () => {
      const stdout = `not json\n${toStdout(aResult())}`

      expect(ClaudeStreamJson.read({ stdout, exitCode: 0 }).answered).toBe(true)
    })
  })
})
