import { ClaudeCallOutcomes } from './claude-call-outcomes.mjs'

const STDERR_LINES = 20

// claude -p's stream-json output, read into an answer or a failure.
export class ClaudeStreamJson {
  static read({ stdout, stderr = '', exitCode, seconds = 0 }) {
    const lines = stdout.split('\n').flatMap(ClaudeStreamJson.parseLine)
    const init = ClaudeStreamJson.readInit(lines.find((line) => line.subtype === 'init'))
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
    return ClaudeStreamJson.readAnswer(result, seconds, init)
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
