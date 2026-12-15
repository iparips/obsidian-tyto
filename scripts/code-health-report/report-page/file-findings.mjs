import { relative, sep } from 'node:path'
import { OverLimitRatio } from './over-limit-ratio.mjs'

// Which of summary's limits each value of fallow's exceeded names.
const EXCEEDED_LIMITS = {
  cyclomatic: ['cyclomatic'],
  cognitive: ['cognitive'],
  both: ['cyclomatic', 'cognitive'],
  crap: ['crap'],
  cyclomatic_crap: ['cyclomatic', 'crap'],
  cognitive_crap: ['cognitive', 'crap'],
  all: ['cyclomatic', 'cognitive', 'crap'],
}
const DEAD_CODE_KINDS = [
  ['unused_exports', 'Unused export'],
  ['unused_types', 'Unused type'],
]

// Each tool's JSON as the details panel's findings, keyed by repo-relative path. fallow leaves
// an empty array out rather than writing [], so each defaults to empty.
export class FileFindings {
  static fromHealth(health) {
    const limits = FileFindings.getHealthLimits(health.summary)
    const overLimit = (health.findings ?? []).map((finding) => ({
      ...FileFindings.locate(finding, finding.name, 'Over a limit'),
      message: FileFindings.describeExceeded(finding, limits),
      overLimitRatio: OverLimitRatio.ofHealthFinding(finding, EXCEEDED_LIMITS, limits),
    }))
    const large = (health.large_functions ?? []).map((entry) => ({
      ...FileFindings.locate(entry, entry.name, 'Large function'),
      message: `${entry.line_count} lines (limit ${limits.size})`,
      overLimitRatio: entry.line_count / limits.size,
    }))
    return FileFindings.groupByPath([...overLimit, ...large])
  }

  static fromDupes(dupes) {
    return FileFindings.groupByPath(
      (dupes.clone_groups ?? []).flatMap(FileFindings.describeCloneGroup),
    )
  }

  static fromDeadCode(deadCode) {
    const unused = (entry, title, kind) => ({
      ...FileFindings.locate(entry, title, kind),
      message: kind,
    })
    return FileFindings.groupByPath([
      ...(deadCode.unused_files ?? []).map((entry) =>
        unused({ ...entry, line: null }, '', 'Unused file'),
      ),
      ...DEAD_CODE_KINDS.flatMap(([key, kind]) =>
        (deadCode[key] ?? []).map((entry) => unused(entry, entry.export_name, kind)),
      ),
      ...(deadCode.unused_class_members ?? []).map((entry) =>
        unused(entry, `${entry.parent_name}.${entry.member_name}`, 'Unused class member'),
      ),
    ])
  }

  // Grouped by severity, which Band reads back to colour the file.
  static fromSecurity(security) {
    return FileFindings.groupByPath(
      (security.security_findings ?? []).map((finding) => ({
        ...FileFindings.locate(finding, finding.category, finding.severity),
        message: finding.evidence,
      })),
    )
  }

  static fromHotspots(hotspots) {
    return FileFindings.groupByPath(
      (hotspots.hotspots ?? []).map((hotspot) => ({
        ...FileFindings.locate({ ...hotspot, line: null }, `score ${hotspot.score}`, 'Hotspot'),
        message: `${hotspot.commits} commits, ${hotspot.trend}`,
      })),
    )
  }

  static fromEslint(report, root) {
    return FileFindings.groupByPath(
      report.flatMap((file) =>
        file.messages.map(({ ruleId, line, message }) => {
          const path = FileFindings.toRepoPath(file.filePath, root)
          const rule = ruleId ?? 'parse error'
          const overLimitRatio = OverLimitRatio.ofEslintMessage(message)
          return { path, line: line ?? null, title: rule, group: rule, message, overLimitRatio }
        }),
      ),
    )
  }

  // judge/findings.json, a file judged clean having no entry.
  static fromJudge(findingsJson) {
    return FileFindings.groupByPath(
      findingsJson.judged.flatMap(({ path, findings }) =>
        findings.map(({ line, rule, reason, confidence }) => ({
          path,
          line,
          title: `confidence ${confidence}`,
          group: rule,
          message: reason,
        })),
      ),
    )
  }

  static getHealthLimits(summary) {
    return {
      cyclomatic: summary.max_cyclomatic_threshold,
      cognitive: summary.max_cognitive_threshold,
      crap: summary.max_crap_threshold,
      size: summary.max_unit_size_threshold,
    }
  }

  // An exceeded value this list does not know, such as file_lines, is named as fallow gives it.
  static describeExceeded(finding, limits) {
    const names = EXCEEDED_LIMITS[finding.exceeded]
    if (!names) return `exceeded ${finding.exceeded}`
    return names.map((name) => FileFindings.describeLimit(name, finding, limits)).join(', ')
  }

  static describeLimit(name, finding, limits) {
    if (name === 'crap') return `CRAP ${finding.crap.toFixed(1)} (limit ${limits.crap})`
    return `${name} ${finding[name]} (limit ${limits[name]})`
  }

  // One finding per file in the group, naming every instance but the file's first.
  static describeCloneGroup(group) {
    const files = [...new Set(group.instances.map((instance) => instance.file))]
    return files.map((file) => {
      const own = group.instances.find((instance) => instance.file === file)
      const others = group.instances.filter((instance) => instance !== own)
      const title = `lines ${own.start_line}-${own.end_line}`
      const message = `Also at ${others.map(FileFindings.describeInstance).join(', ')}`
      return { path: file, line: own.start_line, title, group: 'Clone group', message }
    })
  }

  static describeInstance(instance) {
    return `${instance.file}:${instance.start_line}-${instance.end_line}`
  }

  static toRepoPath(absolute, root) {
    return relative(root, absolute).split(sep).join('/')
  }

  static locate(entry, title, group) {
    return { path: entry.path, line: entry.line, title, group }
  }

  static groupByPath(located) {
    return located.reduce((byPath, { path, overLimitRatio = null, ...finding }) => {
      const withRatio = { ...finding, overLimitRatio }
      return byPath.set(path, [...(byPath.get(path) ?? []), withRatio])
    }, new Map())
  }
}
