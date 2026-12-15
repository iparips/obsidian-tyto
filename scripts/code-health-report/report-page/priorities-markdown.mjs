import { ComplianceMarkdown } from './compliance/compliance-markdown.mjs'
import { PriorityFileMarkdown } from './priority-file-markdown.mjs'
import { FindingWeights, WEIGHTS } from './finding-weights.mjs'
import { PRIORITIES, PriorityRanking } from './priority-ranking.mjs'

const INPUTS = {
  complexity: 'fallow-health',
  duplication: 'fallow-dupes',
  unused: 'fallow-dead-code',
  security: 'fallow-security',
  coverage: 'coverage',
  eslint: 'eslint',
}

// priorities.md: the files to fix first, source code then test code, for a person or
// an agent to work down.
export class PrioritiesMarkdown {
  static render(data, weights = new FindingWeights({})) {
    const parts = PrioritiesMarkdown.buildParts(data.files, weights)
    return [
      '# Code Health Priorities',
      '',
      `Generated ${data.generatedOn} by code-health-report.`,
      '',
      ...PrioritiesMarkdown.describeChangeSet(data),
      ...PrioritiesMarkdown.describeMissing(data),
      ...PrioritiesMarkdown.describeUsage(weights),
      ...PrioritiesMarkdown.describeTotals(parts),
      ...parts.flatMap((part) => PrioritiesMarkdown.describePart(part)),
      ...ComplianceMarkdown.describe(data),
    ].join('\n')
  }

  static buildParts(files, weights) {
    return [
      { title: 'Source Code', prefix: '', ranked: PriorityRanking.rank(files, false, weights) },
      { title: 'Test Code', prefix: 'T', ranked: PriorityRanking.rank(files, true, weights) },
    ]
  }

  static describeChangeSet({ changeSet }) {
    if (!changeSet) return []
    const { baseRevision, mergeBase, fileCount } = changeSet
    const files = `${fileCount} file${fileCount === 1 ? '' : 's'}`
    return [
      `Against ${baseRevision} at ${mergeBase.slice(0, 7)}: ${files} changed. Only those files are listed.`,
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

  static describeUsage(weights) {
    return [
      '## How To Use It',
      '',
      '- Source code comes first, then test code, each ranked highest score first into three priority sections. Take files from Priority 1 first; each lists its findings, worst first, with the line to start at.',
      '- Test files carry no coverage findings: tests produce coverage rather than receive it.',
      '- Fix a file whole, then run the report again: the ranking moves as files improve.',
      '- index.html, beside this file, shows the same findings on a map, with coverage and history.',
      `- Score: the sum of finding weights (${weights.describe()}), times 1 plus a tenth of the file's commits in the last quarter.`,
      '',
    ]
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
