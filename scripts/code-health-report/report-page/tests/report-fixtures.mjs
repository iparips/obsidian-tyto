// A builder per input shape, holding only the fields the page reads.

export const aHealth = ({ findings = [], largeFunctions = [], fileScores = [] } = {}) => ({
  summary: {
    max_cyclomatic_threshold: 20,
    max_cognitive_threshold: 15,
    max_crap_threshold: 30,
    max_unit_size_threshold: 60,
  },
  findings,
  large_functions: largeFunctions,
  file_scores: fileScores,
})

export const aHealthFinding = (fields) => ({
  path: 'src/alpha/one.ts',
  name: 'run',
  line: 7,
  cyclomatic: 5,
  cognitive: 3,
  exceeded: 'cyclomatic',
  ...fields,
})

export const aHotspots = (hotspots = []) => ({ hotspots })

export const aHotspot = (fields) => ({
  path: 'src/alpha/one.ts',
  score: 30,
  commits: 4,
  trend: 'stable',
  ...fields,
})

export const aDupes = (groups = []) => ({
  clone_groups: groups.map((instances) => ({
    instances: instances.map(([file, start_line, end_line]) => ({ file, start_line, end_line })),
  })),
})

export const aDeadCode = ({ files = [], exports = [], types = [], members = [] } = {}) => ({
  unused_files: files.map((path) => ({ path })),
  unused_exports: exports,
  unused_types: types,
  unused_class_members: members,
})

export const aSecurity = (findings = []) => ({ security_findings: findings })

export const aSecurityFinding = (fields) => ({
  path: 'src/alpha/one.ts',
  line: 3,
  category: 'command-injection',
  severity: 'medium',
  evidence: 'Non-literal command',
  ...fields,
})

export const anEslintReport = (root, files = {}) =>
  Object.entries(files).map(([path, messages]) => ({ filePath: `${root}/${path}`, messages }))

export const anEslintMessage = (fields) => ({
  ruleId: 'max-depth',
  line: 4,
  message: 'Blocks are nested too deeply',
  ...fields,
})

// One statement per entry of hits, each on its own line, with no branches or functions.
export const aFileCoverage = (hits = [1]) => ({
  s: Object.fromEntries(hits.map((count, id) => [id, count])),
  statementMap: Object.fromEntries(
    hits.map((_, id) => [id, { start: { line: id + 1 }, end: { line: id + 1 } }]),
  ),
  b: {},
  f: {},
})

// judge/findings.json, as BranchJudge writes it.
export const aJudgeFindings = ({ judged = [], skipped = [] } = {}) => ({
  baseRevision: 'origin/main',
  mergeBase: '1a2b3c4d5e6f7a8b9c0d',
  requestedModel: 'claude-opus-5-5',
  model: 'claude-opus-5-5',
  rubricHash: '3fa2c1d09b7e',
  judged,
  skipped,
})

export const aJudgeFinding = (fields) => ({
  line: 12,
  rule: 'Naming: Methods',
  reason: 'fileNames is a noun, so it reads as data.',
  confidence: 'high',
  ...fields,
})

export const aStatus = (step, fields) => ({ ran: true, step, outcome: 'ran', note: '', ...fields })

// What ReportInputs.read returns with every step ran and nothing found.
export const aReportInputs = (root, fields) => ({
  scope: [],
  sourceRoot: 'src',
  coverage: {},
  health: aHealth(),
  dupes: aDupes(),
  deadCode: aDeadCode(),
  security: aSecurity(),
  eslint: anEslintReport(root),
  hotspots: { week: aHotspots(), month: aHotspots() },
  compliance: aJudgeFindings(),
  statuses: {},
  changeSet: null,
  ...fields,
})

// What ChangeSet.read returns, one modified file per path.
export const aChangeSet = (paths = [], fields) => ({
  baseRevision: 'origin/main',
  mergeBase: '1a2b3c4d5e6f7a8b9c0d',
  files: paths.map((path) => ({ path, status: 'modified', diff: '', changedLines: [1] })),
  ...fields,
})
