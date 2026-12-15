// The Coding Guidelines Compliance section of priorities.md: the judge's findings per file, unscored.
export class ComplianceMarkdown {
  // Unscored, so after the ranking (D6). An off or missing judge leaves no section.
  static describe(data) {
    const status = data.inputs.judge
    if (!status || ['off', 'missing'].includes(status.outcome)) return []
    const heading = ['## Coding Guidelines Compliance', '']
    if (!status.ran) return [...heading, `The judge did not run: ${status.note}.`, '']
    const { model, rubricHash, skipped } = data.judge
    const judged = data.files.filter((file) => file.findings.compliance?.length)
    return [
      ...heading,
      `Judged by ${model} against rubric ${rubricHash}, on the lines this branch changed. Unscored, so the ranking above does not count them. A model judged each one: read it against the code before acting.`,
      '',
      ...(judged.length
        ? judged.flatMap(ComplianceMarkdown.describeJudgedFile)
        : ['No findings.', '']),
      ...ComplianceMarkdown.describeUnjudged(skipped),
    ]
  }

  static describeJudgedFile({ path, findings }) {
    const byLine = [...findings.compliance].sort((a, b) => a.line - b.line)
    const items = byLine.map(
      ({ line, group, message, title }) => `- line ${line}: ${group}. ${message} (${title})`,
    )
    return [`### ${path}`, '', ...items, '']
  }

  static describeUnjudged(skipped) {
    if (skipped.length === 0) return []
    const files = skipped.map(({ path, reason }) => `${path}, ${reason}`).join('; ')
    return [`Not judged: ${files}.`, '']
  }
}
