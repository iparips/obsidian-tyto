// How far past its limit a finding is: its value over its limit, or null where it has none.
export class OverLimitRatio {
  // The furthest past its limit of the values a health finding exceeded.
  static ofHealthFinding(finding, exceededLimits, limits) {
    const names = exceededLimits[finding.exceeded]
    if (!names) return null
    return Math.max(...names.map((name) => finding[name] / limits[name]))
  }

  // Every ESLint limit rule writes its value then "Maximum allowed is N".
  static ofEslintMessage(message) {
    const match = message.match(/(\d+)\)?\. Maximum allowed is (\d+)/)
    return match ? Number(match[1]) / Number(match[2]) : null
  }
}
