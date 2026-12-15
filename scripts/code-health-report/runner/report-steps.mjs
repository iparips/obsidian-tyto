const MINUTE = 60_000

// Every tool step of a run, in order. report-page is the bin's, since it reads the run's results.
// A step: { name, tool, command, args, env?, needs?, timeout?, output?, off, missing }
export class ReportSteps {
  static build(run) {
    return [
      ReportSteps.buildCoverage(run),
      ReportSteps.buildHealth(run),
      ...ReportSteps.buildHotspots(run),
      ...['dupes', 'dead-code', 'architecture'].map((command) =>
        ReportSteps.buildFallow(run, `fallow-${command}`, `fallow-${command}`, command, [command]),
      ),
      ...ReportSteps.buildSecurityAndViz(run),
      ReportSteps.buildEslint(run, 'eslint', 'json', 'report.json'),
      ReportSteps.buildEslint(run, 'eslint-html', 'html', 'report.html'),
    ]
  }

  static buildHotspots(run) {
    return run.windows.map((w) =>
      ReportSteps.buildFallow(run, 'fallow-hotspots', `fallow-hotspots-${w}`, `hotspots-${w}`, [
        'health',
        '--hotspots',
        '--since',
        run.dates[w],
      ]),
    )
  }

  static buildSecurityAndViz(run) {
    const out = run.settings.outDir
    return [
      ReportSteps.buildFallowStep(run, 'fallow-security', 'fallow-security', [
        'security',
        '--format',
        'json',
        '-o',
        `${out}/fallow/security.json`,
        '--quiet',
      ]),
      ReportSteps.buildFallowStep(run, 'fallow-viz', 'fallow-viz', [
        'viz',
        '--out',
        `${out}/fallow/viz.html`,
        '--no-open',
        '--quiet',
      ]),
    ]
  }

  static buildCoverage({ settings, tools }) {
    const folder = `${settings.outDir}/coverage`
    return {
      name: 'coverage',
      tool: 'vitest',
      command: tools.vitest,
      args: ['run', '--coverage', `--coverage.reportsDirectory=${folder}`, '--no-watch'],
      timeout: 10 * MINUTE,
      output: `${folder}/coverage-final.json`,
      disabledCondition: !settings.steps.coverage,
      missing: ReportSteps.findMissing({
        vitest: tools.vitest,
        'a coverage provider': tools.coverageProvider,
      }),
    }
  }

  // Without coverage, health still finds complexity, so it runs on rather than waiting for it.
  static buildHealth(run) {
    const withCoverage = ReportSteps.canRunCoverage(run)
    const coverage = withCoverage
      ? ['--coverage', `${run.settings.outDir}/coverage/coverage-final.json`]
      : []
    const args = ['health', ...coverage, '--since', run.dates.all]
    const step = ReportSteps.buildFallow(run, 'fallow-health', 'fallow-health', 'health', args)
    return withCoverage ? { ...step, needs: ['coverage'] } : step
  }

  static canRunCoverage({ settings, tools }) {
    return settings.steps.coverage && tools.vitest !== null && tools.coverageProvider !== null
  }

  static buildFallow(run, switchName, name, file, args) {
    const out = run.settings.outDir
    const output = ['--format', 'markdown', '-o', `${out}/fallow/${file}.md`]
    const json = ['--json-file', `${out}/fallow/${file}.json`]
    return ReportSteps.buildFallowStep(run, switchName, name, [
      ...args,
      ...output,
      ...json,
      '--quiet',
    ])
  }

  // fallow's launcher misses the package's companion under an isolated install, so it is named.
  static buildFallowStep({ settings, tools }, switchName, name, args) {
    const env = tools.fallowTypeAware
      ? { env: { FALLOW_TYPE_AWARE_BIN: tools.fallowTypeAware } }
      : {}
    return {
      name,
      tool: 'fallow',
      command: tools.fallow,
      args,
      ...env,
      disabledCondition: !settings.steps[switchName],
      missing: ReportSteps.findMissing({ fallow: tools.fallow }),
    }
  }

  static buildEslint({ settings, tools }, name, format, file) {
    const config = settings.eslintConfig === null ? [] : ['--config', settings.eslintConfig]
    const output = ['--format', format, '--output-file', `${settings.outDir}/eslint/${file}`]
    return {
      name,
      tool: 'eslint',
      command: tools.eslint,
      args: [...config, ...output, settings.sourceRoot],
      disabledCondition: !settings.steps.eslint,
      missing: ReportSteps.findMissing({ eslint: tools.eslint }),
    }
  }

  // The first thing the step needs that did not resolve, else null.
  static findMissing(needs) {
    return Object.entries(needs).find(([, path]) => path === null)?.[0] ?? null
  }
}
