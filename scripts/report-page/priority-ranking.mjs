// What each finding costs, by category: a security hole outranks a complex function, which
// outranks a clone, a size warning and an unused export, in that order.
export const WEIGHTS = { security: 100, complexity: 50, duplication: 20, eslint: 10, unused: 5 }
// Naming and loop style are a rename or a rewrite of one statement, not a reshaping.
export const STYLE_RULES = {
  rules: ['@typescript-eslint/naming-convention', 'no-restricted-syntax'],
  weight: 3,
}
// 100 is one security finding, two complexity findings, or ten shape warnings in a quiet file.
export const PRIORITIES = [
  { name: 'Priority 1', meaning: 'fix first', from: 100, range: 'score 100 or more' },
  { name: 'Priority 2', meaning: 'fix next', from: 30, range: 'score 30 to 99' },
  { name: 'Priority 3', meaning: 'fix when passing', from: 0, range: 'score below 30' },
]
const CHURN_WINDOW = 'quarter'
const COMMITS_PER_STEP = 10

// Ranks source files by what their findings cost, raised by how often the file changes, since
// a problem in code that keeps changing is paid for on every change.
export class PriorityRanking {
  static rank(files) {
    return files
      .filter((file) => !file.isTest)
      .map((file) => PriorityRanking.score(file))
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

  static score(file) {
    const findings = PriorityRanking.listFindings(file)
    const cost = findings.reduce((total, finding) => total + PriorityRanking.weigh(finding), 0)
    const commits = PriorityRanking.getCommits(file)
    const score = Math.round(cost * (1 + commits / COMMITS_PER_STEP))
    return { file, findings, commits, score }
  }

  static weigh(finding) {
    const isStyle = finding.category === 'eslint' && STYLE_RULES.rules.includes(finding.group)
    return isStyle ? STYLE_RULES.weight : WEIGHTS[finding.category]
  }

  // Heaviest category first, then by line, so the worst of a file reads first.
  static listFindings(file) {
    const categories = Object.keys(WEIGHTS).sort((a, b) => WEIGHTS[b] - WEIGHTS[a])
    return categories.flatMap((category) =>
      (file.findings[category] ?? [])
        .map((finding) => ({ ...finding, category }))
        .sort((a, b) => (a.line ?? 0) - (b.line ?? 0)),
    )
  }

  // A file with no change count, because git did not run, ranks on its findings alone.
  static getCommits(file) {
    return file.cells.changes?.[CHURN_WINDOW]?.value ?? 0
  }
}
