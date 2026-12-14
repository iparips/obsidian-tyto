import { PRIORITIES, PriorityRanking, STYLE_RULES, WEIGHTS } from './priority-ranking.mjs'

const INPUTS = {
  complexity: 'fallow-health',
  duplication: 'fallow-dupes',
  unused: 'fallow-dead-code',
  security: 'fallow-security',
  eslint: 'eslint',
}

// reports/priorities.md: the files to fix first, for a person or an agent to work down.
export class PrioritiesMarkdown {
  static render(data) {
    const ranked = PriorityRanking.rank(data.files)
    return [
      '# Code Health Priorities',
      '',
      `Generated ${data.generatedOn} by bun run report. Source files only: test files are left out.`,
      '',
      ...PrioritiesMarkdown.describeMissing(data),
      ...PrioritiesMarkdown.describeUsage(),
      ...PrioritiesMarkdown.describeTotals(ranked),
      ...PrioritiesMarkdown.describeSections(ranked),
    ].join('\n')
  }

  static describeUsage() {
    return [
      '## How To Use It',
      '',
      '- Every file with a finding is listed, highest score first, in three priority sections. Take files from Priority 1 first; each lists its findings, worst first, with the line to start at.',
      '- Fix a file whole, then run bun run report again: the ranking moves as files improve.',
      '- reports/index.html shows the same findings on a map, with coverage and history.',
      `- Score: the sum of finding weights (${PrioritiesMarkdown.describeWeights()}), times 1 plus a tenth of the file's commits in the last quarter.`,
      '',
    ]
  }

  // A tool that did not run would rank its files as clean, so the reader is told.
  static describeMissing(data) {
    const missing = Object.entries(INPUTS).filter(([, step]) => !data.inputs[step]?.ran)
    if (missing.length === 0) return []
    const names = missing.map(([category, step]) => `${category} (${step})`).join(', ')
    return [`Did not run, so missing from the ranking: ${names}.`, '']
  }

  static describeWeights() {
    return Object.entries(WEIGHTS)
      .map(([category, weight]) => `${category} ${weight}`)
      .concat(`ESLint naming and loop rules ${STYLE_RULES.weight}`)
      .join(', ')
  }

  static describeTotals(ranked) {
    const files = (priority) => ranked.filter((entry) => entry.priority === priority).length
    return [
      '## Totals',
      '',
      `${ranked.length} files have findings, every one listed below, highest score first.`,
      '',
      '| Priority | Files |',
      '| -------- | ----- |',
      ...PRIORITIES.map((priority) => `| ${priority.name} | ${files(priority)} |`),
      '',
      ...PrioritiesMarkdown.describeCategories(ranked),
    ]
  }

  static describeCategories(ranked) {
    const count = (category) =>
      ranked.flatMap((entry) => entry.findings).filter((f) => f.category === category).length
    return [
      '| Category | Findings |',
      '| -------- | -------- |',
      ...Object.keys(WEIGHTS).map((category) => `| ${category} | ${count(category)} |`),
      '',
    ]
  }

  // Ranks run on across sections, so a file's number is its rank overall.
  static describeSections(ranked) {
    return PRIORITIES.flatMap((priority) => {
      const entries = ranked.filter((entry) => entry.priority === priority)
      return [
        `## ${priority.name}: ${priority.meaning} (${priority.range})`,
        '',
        ...(entries.length ? entries.flatMap(PrioritiesMarkdown.describeFile) : ['None.', '']),
      ]
    })
  }

  static describeFile({ file, findings, commits, score, rank }) {
    return [
      `### ${rank}. ${file.path}`,
      '',
      `Score ${score}. ${PrioritiesMarkdown.describeFacts(file, commits)}`,
      '',
      ...PrioritiesMarkdown.mergeRepeats(findings).map((item) => `- ${item}`),
      '',
    ]
  }

  static describeFacts(file, commits) {
    const lines = file.coverage.lines
    const coverage =
      lines?.pct === undefined ? 'coverage not measured' : `${lines.pct}% of lines covered`
    const crap = file.crap ? `, highest CRAP ${file.crap.max}` : ''
    return `${file.lines} lines, ${coverage}${crap}, ${commits} commits in the last quarter.`
  }

  // The same message on several lines reads once, with every line it is on.
  static mergeRepeats(findings) {
    const merged = new Map()
    findings.forEach((finding) => {
      const key = PrioritiesMarkdown.describeFinding({ ...finding, line: null })
      merged.set(key, [...(merged.get(key) ?? []), finding.line])
    })
    return [...merged].map(([text, lines]) => PrioritiesMarkdown.placeLines(text, lines))
  }

  static placeLines(text, lines) {
    const known = lines.filter((line) => line !== null && line !== undefined)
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
