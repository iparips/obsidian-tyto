import { Band } from '../band.mjs'

const SEVERITIES = ['critical', 'high', 'medium', 'low']
// The band a group alone sets in its file, where the category's count rule does not give it.
const GROUP_BANDS = {
  complexity: () => 'high',
  security: (group) => Band.ofSecurity([group.name]),
  hotspots: (_group, fileBand) => fileBand,
}

// A file's findings for one category worst first, grouped as the tool groups them.
// RankedFinding: { finding, band }, the band being its group's.
export class ViolationRanking {
  static rank(findings, category, fileBand) {
    return [...new Set(findings.map((finding) => finding.group))]
      .map((name) => ViolationRanking.buildGroup(name, findings, category, fileBand))
      .sort((a, b) => ViolationRanking.compareGroups(a, b, category))
      .flatMap((group) => group.findings.map((finding) => ({ finding, band: group.band })))
  }

  static buildGroup(name, findings, category, fileBand) {
    const members = findings
      .filter((finding) => finding.group === name)
      .sort(ViolationRanking.compareFindings)
    const group = { name, findings: members }
    const bandOf = GROUP_BANDS[category.id] ?? (() => Band.ofValue(category, members.length))
    return { ...group, band: bandOf(group, fileBand) }
  }

  static compareGroups(a, b, category) {
    const severityOf = (group) => (category.id === 'security' ? SEVERITIES.indexOf(group.name) : 0)
    return (
      Band.compareWorstFirst(a.band, b.band) ||
      severityOf(a) - severityOf(b) ||
      b.findings.length - a.findings.length ||
      ViolationRanking.getRatio(b.findings[0]) - ViolationRanking.getRatio(a.findings[0]) ||
      a.name.localeCompare(b.name)
    )
  }

  static compareFindings(a, b) {
    return (
      ViolationRanking.getRatio(b) - ViolationRanking.getRatio(a) || (a.line ?? 0) - (b.line ?? 0)
    )
  }

  // A finding with no numeric limit counts as 0.
  static getRatio(finding) {
    return finding.overLimitRatio ?? 0
  }
}
