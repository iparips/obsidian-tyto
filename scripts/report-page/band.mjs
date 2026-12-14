const CRAP_MODERATE = 10
const CRAP_HIGH = 30
const HIGH_SEVERITIES = new Set(['high', 'critical'])

export class Band {
  static ofValue(category, value) {
    if (value >= category.high) return 'high'
    return value >= category.moderate ? 'moderate' : 'none'
  }

  // A health finding is at a limit by definition, so any one is high.
  static ofComplexity(findingCount, crapMax) {
    if (findingCount > 0 || (crapMax ?? 0) >= CRAP_HIGH) return 'high'
    return (crapMax ?? 0) >= CRAP_MODERATE ? 'moderate' : 'none'
  }

  // fallow's security severities: low and medium are moderate, high and critical high.
  static ofSecurity(severities) {
    if (severities.some((severity) => HIGH_SEVERITIES.has(severity))) return 'high'
    return severities.length > 0 ? 'moderate' : 'none'
  }
}
