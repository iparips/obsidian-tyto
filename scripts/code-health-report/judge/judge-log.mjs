// logs/judge.log: the judge's record, enough to tell a model's judgement from a leak or a failed call.
// The system prompt is not repeated; system-prompt.md beside findings.json holds what was sent.
export class JudgeLog {
  static render({ run, judged, skipped, command, verdicts }) {
    return [
      ...JudgeLog.describeRun(run, judged, skipped),
      ...JudgeLog.describeRubric(run),
      '== Command',
      command.argv.map(JudgeLog.quote).join(' '),
      `working directory: ${command.workDir}`,
      '',
      ...JudgeLog.describeClaude(verdicts),
      '== Attempts',
      ...verdicts.flatMap(JudgeLog.describeVerdict),
      '',
      '== Prompts',
      ...verdicts.flatMap(({ path, prompt }) => [`--- ${path}`, prompt]),
    ].join('\n')
  }

  static describeRun({ changeSet, settings }, judged, skipped) {
    return [
      '== Run',
      `base revision: ${changeSet.baseRevision}`,
      `merge base: ${changeSet.mergeBase}`,
      `change set: ${changeSet.files.length} changed; cap ${settings.judgeMaxFiles}`,
      ...judged.map(({ path }) => `judged: ${path}`),
      ...skipped.map(({ path, reason }) => `skipped: ${path}, ${reason}`),
      '',
    ]
  }

  static describeRubric({ rubric, rubricHash, systemPromptFile }) {
    return [
      '== Rubric',
      `CODE_HEALTH_RUBRIC_DIR: ${rubric.dir}`,
      ...rubric.files.map(({ path, text }) => `read: ${path}, ${Buffer.byteLength(text)} bytes`),
      `rubric hash: ${rubricHash}`,
      `system prompt: ${systemPromptFile}`,
      '',
    ]
  }

  // From the first init line any call printed: these must match between a local and a CI run.
  static describeClaude(verdicts) {
    const init = verdicts.flatMap(({ attempts }) => attempts).find((attempt) => attempt.init)?.init
    if (!init) return ['== Claude', 'no call printed an init line', '']
    return [
      '== Claude',
      `claude_code_version: ${init.claudeCodeVersion}`,
      `tools: ${init.tools.join(', ') || 'none'}`,
      `mcp_servers: ${init.mcpServers.join(', ') || 'none'}`,
      `plugins: ${init.plugins.join(', ') || 'none'}`,
      `apiKeySource: ${init.apiKeySource}`,
      '',
    ]
  }

  static describeVerdict({ path, attempts, screened }) {
    const lines = attempts.flatMap((attempt, index) =>
      JudgeLog.describeAttempt(path, index + 1, attempt),
    )
    if (screened === null) return lines
    const drops = screened.dropped.map(
      ({ finding, reason }) => `  dropped: line ${finding.line}, ${finding.rule}: ${reason}`,
    )
    return [...lines, `  kept: ${screened.kept.length} findings`, ...drops]
  }

  static describeAttempt(path, number, attempt) {
    const head = `${path} attempt ${number}: ${attempt.seconds.toFixed(1)}s`
    if (!attempt.answered)
      return [`${head}, failed: ${attempt.reason}`, ...JudgeLog.indent(attempt.detail)]
    const kept = `${attempt.findings.length} findings answered`
    return [
      `${head}, exit 0, context ${attempt.contextTokens} tokens, model ${attempt.model}, ${kept}`,
    ]
  }

  static indent(text) {
    return text ? text.split('\n').map((line) => `  | ${line}`) : []
  }

  // Shell-style, so the empty values of --tools and --setting-sources stay visible.
  static quote(arg) {
    return /^[\w./:=@-]+$/.test(arg) ? arg : `'${arg.replaceAll("'", "'\\''")}'`
  }
}
