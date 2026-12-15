// What the judge keeps of an answer. The prompt asks for changed lines only; the screen guarantees it.
export class JudgeFindings {
  // findings: the answer's; lineCount: the file's lines; rules: Rubric.listRules
  static screen(findings, file, lineCount, rules) {
    return findings.reduce(
      ({ kept, dropped }, finding) => {
        const reason = JudgeFindings.findDropReason(finding, file, lineCount, rules)
        if (reason === null) return { kept: [...kept, finding], dropped }
        return { kept, dropped: [...dropped, { finding, reason }] }
      },
      { kept: [], dropped: [] },
    )
  }

  static findDropReason({ line, rule }, file, lineCount, rules) {
    if (line > lineCount) return `line ${line} is past the file's last line, ${lineCount}`
    if (!rules.includes(rule)) return `the rubric has no rule ${rule}`
    if (file.status === 'modified' && !file.changedLines.includes(line))
      return `line ${line} is not one the change touched`
    return null
  }
}
