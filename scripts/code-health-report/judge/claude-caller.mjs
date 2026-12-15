import { spawn } from 'node:child_process'
import { ClaudeCallOutcomes } from './claude-call-outcomes.mjs'

export const CALL_TIMEOUT = 5 * 60_000
const STDERR_LINES = 20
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
  constructor({ model, systemPromptFile, schema, workDir, command }) {
    this.args = ClaudeCaller.buildArgs({ model, systemPromptFile, schema })
    this.ruleCount = schema.properties.findings.items.properties.rule.enum.length
    this.workDir = workDir
    this.command = command
  }

  // Never rejects: a spawn error or a timeout is a failure like any other.
  async ask(prompt) {
    const started = Date.now()
    const run = await this.runClaude(prompt)
    const seconds = (Date.now() - started) / 1000
    if (run.error !== null)
      return ClaudeCallOutcomes.ofFailure({ reason: run.error, detail: run.stderr, seconds })
    return ClaudeCaller.readStreamJson({ ...run, seconds })
  }

  // Detached, so the timeout kills the whole group, as the bin's runProcess does.
  runClaude(prompt) {
    return new Promise((resolve) => {
      const child = spawn(this.command, this.args, { cwd: this.workDir, detached: true })
      const output = { stdout: '', stderr: '', timedOut: false }
      child.stdout.on('data', (chunk) => (output.stdout += chunk))
      child.stderr.on('data', (chunk) => (output.stderr += chunk))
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

  static readStreamJson({ stdout, stderr = '', exitCode, seconds = 0 }) {
    const lines = stdout.split('\n').flatMap(ClaudeCaller.parseLine)
    const init = ClaudeCaller.readInit(lines.find((line) => line.subtype === 'init'))
    const result = lines.findLast((line) => line.type === 'result') ?? null
    const stderrTail = stderr.trimEnd().split('\n').slice(-STDERR_LINES).join('\n')
    const fail = (reason) =>
      ClaudeCallOutcomes.ofFailure({
        reason,
        detail: [result?.result ?? '', stderrTail].filter(Boolean).join('\n'),
        seconds,
        init,
      })
    if (result === null) return fail(`exit ${exitCode}, and no result line`)
    if (result.is_error) return fail(String(result.result ?? result.subtype))
    if (exitCode !== 0) return fail(`exit ${exitCode}`)
    if (!Array.isArray(result.structured_output?.findings))
      return fail('the result has no structured_output')
    return ClaudeCaller.readAnswer(result, seconds, init)
  }

  // The answering model is modelUsage's first key: what the CLI says answered, which an alias would hide.
  static readAnswer(result, seconds, init) {
    const usage = result.usage ?? {}
    return ClaudeCallOutcomes.ofAnswer({
      findings: result.structured_output.findings,
      model: Object.keys(result.modelUsage ?? {})[0] ?? null,
      contextTokens:
        (usage.input_tokens ?? 0) +
        (usage.cache_creation_input_tokens ?? 0) +
        (usage.cache_read_input_tokens ?? 0),
      seconds,
      init,
    })
  }

  static readInit(line) {
    if (!line) return null
    return {
      claudeCodeVersion: line.claude_code_version,
      tools: line.tools ?? [],
      mcpServers: (line.mcp_servers ?? []).map((server) => server.name ?? server),
      plugins: (line.plugins ?? []).map((plugin) => plugin.name),
      apiKeySource: line.apiKeySource,
    }
  }

  // A line that is not JSON, such as a warning, is skipped.
  static parseLine(text) {
    try {
      return text.trim() ? [JSON.parse(text)] : []
    } catch {
      return []
    }
  }
}
