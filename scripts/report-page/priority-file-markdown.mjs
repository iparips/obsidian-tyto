// One ranked file in reports/priorities.md: its heading, its facts, and its findings as bullets.
export class PriorityFileMarkdown {
  static describe({ file, findings, commits, score, rank }, prefix) {
    return [
      `### ${prefix}${rank}. ${file.path}`,
      '',
      `Score ${score}. ${PriorityFileMarkdown.describeFacts(file, commits)}`,
      '',
      ...PriorityFileMarkdown.mergeRepeats(findings).map((item) => `- ${item}`),
      '',
    ]
  }

  // A test file has no coverage of its own, so its line says nothing of it.
  static describeFacts(file, commits) {
    const pct = file.coverage.lines?.pct
    const coverage = pct === undefined ? '' : `, ${pct}% of lines covered`
    const crap = file.crap ? `, highest CRAP ${file.crap.max}` : ''
    return `${file.lines} lines${coverage}${crap}, ${commits} commits in the last quarter.`
  }

  // The same message on several lines reads once, with every line it is on, each once.
  static mergeRepeats(findings) {
    const merged = new Map()
    findings.forEach((finding) => {
      const key = PriorityFileMarkdown.describeFinding({ ...finding, line: null })
      merged.set(key, [...(merged.get(key) ?? []), finding.line])
    })
    return [...merged].map(([text, lines]) => PriorityFileMarkdown.placeLines(text, lines))
  }

  static placeLines(text, lines) {
    const known = [...new Set(lines.filter((line) => line !== null && line !== undefined))]
    if (known.length === 0) return text
    const [category, ...rest] = text.split(', ')
    const where = known.length === 1 ? 'line' : 'lines'
    return `${category}, ${where} ${known.join(', ')}: ${rest.join(', ')}`
  }

  // ESLint's title is its rule, which the group already names.
  static describeFinding({ category, line, group, title, message }) {
    const where = line === null || line === undefined ? '' : `line ${line}: `
    const label = title && title !== group ? `${group}, ${title}` : group
    return `${category}, ${where}${label}. ${message}`
  }
}
