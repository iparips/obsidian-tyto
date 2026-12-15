import { describe, expect, it } from 'vitest'
import { ClaudeCaller } from '../claude-caller.mjs'
import { JudgePrompt } from '../judge-prompt.mjs'

const SCHEMA = JudgePrompt.buildSchema(['Naming: Methods'])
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
