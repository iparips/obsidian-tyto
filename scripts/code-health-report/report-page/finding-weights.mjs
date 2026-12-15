// What each finding costs, by category: a security hole outranks a complex function, which
// outranks a clone, a size warning and an unused export, in that order.
export const WEIGHTS = {
  security: 100,
  complexity: 50,
  duplication: 20,
  coverage: 30,
  eslint: 10,
  unused: 5,
}
// Findings lighter than their category. One uncovered callback is a small gap where low line
// coverage is a large one.
export const LIGHT_FINDINGS = [
  { label: 'untested function', category: 'coverage', groups: ['untested function'], weight: 5 },
]

// What each finding weighs in the ranking: an ESLint rule the repo's config weighs, else a light
// finding, else its category.
export class FindingWeights {
  constructor(eslintRuleWeights) {
    this.eslintRuleWeights = eslintRuleWeights
  }

  getWeight(finding) {
    if (finding.category === 'eslint' && Object.hasOwn(this.eslintRuleWeights, finding.group))
      return this.eslintRuleWeights[finding.group]
    const light = LIGHT_FINDINGS.find(
      ({ category, groups }) => category === finding.category && groups.includes(finding.group),
    )
    return light ? light.weight : WEIGHTS[finding.category]
  }

  describe() {
    return [
      ...Object.entries(WEIGHTS).map(([category, weight]) => `${category} ${weight}`),
      ...LIGHT_FINDINGS.map(({ label, weight }) => `${label} ${weight}`),
      ...Object.entries(this.eslintRuleWeights).map(
        ([rule, weight]) => `ESLint rule ${rule} ${weight}`,
      ),
    ].join(', ')
  }
}
