import { PriorityFileMarkdown } from './priority-file-markdown.mjs'
import { LIGHT_FINDINGS, PRIORITIES, PriorityRanking, WEIGHTS } from './priority-ranking.mjs'

const INPUTS = {
  complexity: 'fallow-health',
  duplication: 'fallow-dupes',
  unused: 'fallow-dead-code',
  security: 'fallow-security',
  coverage: 'coverage',
  eslint: 'eslint',
}

// reports/priorities.md: the files to fix first, source code then test code, for a person or
// an agent to work down.
export class PrioritiesMarkdown {
  static render(data) {
    const parts = [
      { title: 'Source Code', prefix: '', ranked: PriorityRanking.rank(data.files) },
      { title: 'Test Code', prefix: 'T', ranked: PriorityRanking.rank(data.files, true) },
    ]
    return [
      '# Code Health Priorities',
      '',
      `Generated ${data.generatedOn} by bun run report.`,
      '',
      ...PrioritiesMarkdown.describeMissing(data),
      ...PrioritiesMarkdown.describeUsage(),
      ...PrioritiesMarkdown.describeTotals(parts),
      ...parts.flatMap((part) => PrioritiesMarkdown.describePart(part)),
    ].join('\n')
  }

  // A tool that did not run would rank its files as clean, so the reader is told.
  static describeMissing(data) {
    const missing = Object.entries(INPUTS).filter(([, step]) => !data.inputs[step]?.ran)
    if (missing.length === 0) return []
    const names = missing.map(([category, step]) => `${category} (${step})`).join(', ')
    return [`Did not run, so missing from the ranking: ${names}.`, '']
  }

  static describeUsage() {
    return [
      '## How To Use It',
      '',
      '- Source code comes first, then test code, each ranked highest score first into three priority sections. Take files from Priority 1 first; each lists its findings, worst first, with the line to start at.',
      '- Test files carry no coverage findings: tests produce coverage rather than receive it. The ESLint function-length limit skips describe callbacks, which only group tests, and holds every it, hook and helper.',
      '- Fix a file whole, then run bun run report again: the ranking moves as files improve.',
      '- reports/index.html shows the same findings on a map, with coverage and history.',
      `- Score: the sum of finding weights (${PrioritiesMarkdown.describeWeights()}), times 1 plus a tenth of the file's commits in the last quarter.`,
      '',
    ]
  }

  static describeWeights() {
    return Object.entries(WEIGHTS)
      .map(([category, weight]) => `${category} ${weight}`)
      .concat(LIGHT_FINDINGS.map(({ label, weight }) => `${label} ${weight}`))
      .join(', ')
  }

  static describeTotals(parts) {
    const [source, test] = parts.map((part) => part.ranked)
    return [
      '## Totals',
      '',
      `${source.length} source files and ${test.length} test files have findings, every one listed below.`,
      '',
      ...PrioritiesMarkdown.describeTable(
        ['Priority', 'Source files', 'Test files'],
        [source, test],
        PRIORITIES.map((p) => [p.name, (ranked) => ranked.filter((e) => e.priority === p).length]),
      ),
      ...PrioritiesMarkdown.describeTable(
        ['Category', 'Source findings', 'Test findings'],
        [source, test],
        Object.keys(WEIGHTS).map((c) => [c, (ranked) => PrioritiesMarkdown.count(ranked, c)]),
      ),
    ]
  }

  static count(ranked, category) {
    return ranked.flatMap((entry) => entry.findings).filter((f) => f.category === category).length
  }

  // One row per [label, countFn], with a count for each part.
  static describeTable(headings, parts, rows) {
    return [
      `| ${headings.join(' | ')} |`,
      `| ${headings.map((heading) => '-'.repeat(heading.length)).join(' | ')} |`,
      ...rows.map(([label, countFn]) => `| ${[label, ...parts.map(countFn)].join(' | ')} |`),
      '',
    ]
  }

  // Ranks run on across a part's sections, so a file's number is its rank in that part.
  static describePart({ title, prefix, ranked }) {
    return PRIORITIES.flatMap((priority) => {
      const entries = ranked.filter((entry) => entry.priority === priority)
      return [
        `## ${title}, ${priority.name}: ${priority.meaning} (${priority.range})`,
        '',
        ...(entries.length
          ? entries.flatMap((entry) => PriorityFileMarkdown.describe(entry, prefix))
          : ['None.', '']),
      ]
    })
  }
}
