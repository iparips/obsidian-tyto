import { spawn } from 'node:child_process'
import { ClaudeCallOutcomes } from './claude-call-outcomes.mjs'
import { ClaudeStreamJson } from './claude-stream-json.mjs'

export const CALL_TIMEOUT = 5 * 60_000
// Each shuts out part of the developer's setup, so a local call sees what a CI call sees (D8).
const ISOLATION_FLAGS = [
  '--safe-mode',
  '--setting-sources',
  '',
  '--strict-mcp-config',
  '--tools',
  '',
  '--permission-mode',
  'dontAsk',
  '--no-session-persistence',
]

// One isolated claude -p per file, run from an empty folder. The seam the tests fake: only ask spawns.
export class ClaudeCaller {
  // command is the claude ToolPaths resolved, so the call runs the one the setup check judged.
  constructor({ model, systemPromptFile, schema, workDir, command, env }) {
    this.args = ClaudeCaller.buildArgs({ model, systemPromptFile, schema })
    this.ruleCount = schema.properties.findings.items.properties.rule.enum.length
    this.workDir = workDir
    this.command = command
    this.env = env
  }

  // Never rejects: a spawn error or a timeout is a failure like any other.
  async ask(prompt) {
    const started = Date.now()
    const run = await this.runClaude(prompt)
    const seconds = (Date.now() - started) / 1000
    if (run.error !== null)
      return ClaudeCallOutcomes.ofFailure({ reason: run.error, detail: run.stderr, seconds })
    return ClaudeStreamJson.read({ ...run, seconds })
  }

  // Detached, so the timeout kills the whole group, as the bin's runProcess does.
  runClaude(prompt) {
    return new Promise((resolve) => {
      const child = spawn(this.command, this.args, {
        cwd: this.workDir,
        detached: true,
        env: this.env,
      })
      const output = ClaudeCaller.collectOutput(child)
      const timer = setTimeout(() => {
        output.timedOut = true
        ClaudeCaller.killGroup(child)
      }, CALL_TIMEOUT)
      const finish = (exitCode, error) => {
        clearTimeout(timer)
        resolve({ stdout: output.stdout, stderr: output.stderr, exitCode, error })
      }
      child.once('error', (error) => finish(null, error.message))
      child.once('close', (code, signal) =>
        finish(code, ClaudeCaller.describeStop(output.timedOut, signal)),
      )
      child.stdin.on('error', () => {})
      child.stdin.end(prompt)
    })
  }

  // Filled as the streams arrive; timedOut is set by runClaude's timer.
  static collectOutput(child) {
    const output = { stdout: '', stderr: '', timedOut: false }
    child.stdout.on('data', (chunk) => (output.stdout += chunk))
    child.stderr.on('data', (chunk) => (output.stderr += chunk))
    return output
  }

  // null when claude exited by itself, whatever its code.
  static describeStop(timedOut, signal) {
    if (timedOut) return `stopped after ${CALL_TIMEOUT / 1000}s`
    return signal ? `stopped by ${signal}` : null
  }

  static killGroup(child) {
    try {
      process.kill(-child.pid, 'SIGKILL')
    } catch {
      // Already gone.
    }
  }

  // The argv and working folder for the log, the schema shown by its rule count.
  describeCommand() {
    const schemaAt = this.args.indexOf('--json-schema') + 1
    const argv = this.args.map((arg, index) =>
      index === schemaAt ? `<schema of ${this.ruleCount} rules>` : arg,
    )
    return { argv: [this.command, ...argv], workDir: this.workDir }
  }

  static buildArgs({ model, systemPromptFile, schema }) {
    return [
      '-p',
      '--model',
      model,
      '--output-format',
      'stream-json',
      '--verbose',
      '--json-schema',
      JSON.stringify(schema),
      '--system-prompt-file',
      systemPromptFile,
      ...ISOLATION_FLAGS,
    ]
  }
}
