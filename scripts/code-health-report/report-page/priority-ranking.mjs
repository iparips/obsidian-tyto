import { CoverageGaps } from './coverage-gaps.mjs'
import { FindingWeights, WEIGHTS } from './finding-weights.mjs'

// 100 is one security finding, two complexity findings, or ten shape warnings in a quiet file.
export const PRIORITIES = [
  { name: 'Priority 1', meaning: 'fix first', from: 100, range: 'score 100 or more' },
  { name: 'Priority 2', meaning: 'fix next', from: 30, range: 'score 30 to 99' },
  { name: 'Priority 3', meaning: 'fix when passing', from: 0, range: 'score below 30' },
]
const CHURN_WINDOW = 'quarter'
const COMMITS_PER_STEP = 10

// Ranks source or test files by what their findings cost, raised by how often the file changes,
// since a problem in code that keeps changing is paid for on every change.
export class PriorityRanking {
  static rank(files, isTest = false, weights = new FindingWeights({})) {
    return files
      .filter((file) => file.isTest === isTest)
      .map((file) => PriorityRanking.score(file, weights))
      .filter((ranked) => ranked.score > 0)
      .sort((a, b) => b.score - a.score || a.file.path.localeCompare(b.file.path))
      .map((entry, index) => ({
        ...entry,
        rank: index + 1,
        priority: PriorityRanking.findPriority(entry),
      }))
  }

  static findPriority({ score }) {
    return PRIORITIES.find((priority) => score >= priority.from)
  }

  static score(file, weights = new FindingWeights({})) {
    const findings = PriorityRanking.listFindings(file)
    const cost = findings.reduce((total, finding) => total + weights.getWeight(finding), 0)
    const commits = PriorityRanking.getCommits(file)
    const score = Math.round(cost * (1 + commits / COMMITS_PER_STEP))
    return { file, findings, commits, score }
  }

  // Heaviest category first, then by line, so the worst of a file reads first.
  static listFindings(file) {
    const categories = Object.keys(WEIGHTS).sort((a, b) => WEIGHTS[b] - WEIGHTS[a])
    return categories.flatMap((category) =>
      PriorityRanking.getFindings(file, category)
        .map((finding) => ({ ...finding, category }))
        .sort((a, b) => (a.line ?? 0) - (b.line ?? 0)),
    )
  }

  static getFindings(file, category) {
    if (category === 'coverage') return CoverageGaps.toFindings(file.coverage)
    return file.findings[category] ?? []
  }

  // A file with no change count, because git did not run, ranks on its findings alone.
  static getCommits(file) {
    return file.cells.changes?.[CHURN_WINDOW]?.value ?? 0
  }
}
