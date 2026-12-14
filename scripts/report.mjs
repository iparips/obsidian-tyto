// bun run report: every code health tool in turn, into reports/. It fails only when a
// tool could not run, never on findings. docs/developer/3-code-health-report.md has more.
import { spawn, spawnSync } from 'node:child_process'
import { closeSync, mkdirSync, openSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { ReportPageWriter } from './report-page/report-page-writer.mjs'

const OUT = 'reports'
const WORK = `${OUT}/city/work`
const CCSH_INSTALL = 'npm i -g codecharta-analysis@2.4.0'
const MINUTE = 60_000
const WINDOWS = ['week', 'month', 'quarter', 'year', 'all']
// The coverage scope: src less tests, testUtils and declarations, as a pathspec and as regexes.
const SCOPE = [
  'src',
  ':(exclude,glob)src/**/tests/**',
  ':(exclude)src/testUtils',
  ':(exclude,glob)src/**/*.d.ts',
]
const SCOPE_REGEXES = '/tests/,testUtils/,\\.d\\.ts$'
// fallow and ESLint exit 1 for findings and 2 for an error; the rest exit non-zero only on failure.
const FINDINGS_TOOLS = new Set(['fallow', 'eslint'])

const dates = getWindowDates()
const cityBlocker = findCityBlocker()
const results = new Map()
let running = null

process.on('SIGINT', () => {
  killGroup(running)
  process.exit(130)
})
rmSync(OUT, { recursive: true, force: true })
;['logs', 'fallow', 'eslint', ...(cityBlocker ? [] : ['city/work'])].forEach((dir) =>
  mkdirSync(`${OUT}/${dir}`, { recursive: true }),
)
await buildSteps().reduce((previous, step) => previous.then(() => runStep(step)), Promise.resolve())
printSummary()
process.exit([...results.values()].some((result) => result.fatal) ? 1 : 0)

function getWindowDates() {
  const firstCommit = git(['log', '--reverse', '--format=%as']).split('\n')[0]
  return {
    week: dateAgo(0, 7),
    month: dateAgo(1, 0),
    quarter: dateAgo(3, 0),
    year: dateAgo(12, 0),
    all: firstCommit,
  }
}

// A month back from the 31st lands on the month's last day, not in the month after it.
function dateAgo(months, days) {
  const date = new Date()
  const day = date.getDate() - days
  date.setDate(1)
  date.setMonth(date.getMonth() - months)
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  date.setDate(Math.min(day, lastDay))
  return date.toLocaleDateString('sv-SE')
}

// macOS ships a java stub that exits 1 with no JDK, so presence on the path is not enough.
function findCityBlocker() {
  const java = spawnSync('java', ['-version'], { encoding: 'utf8' })
  const major = Number(/version "(\d+)/.exec(java.stderr ?? '')?.[1])
  if (java.status !== 0 || !(major >= 22)) return 'Java 22 or newer not found'
  const ccsh = spawnSync('ccsh', ['--version'], { stdio: 'ignore' })
  return ccsh.status === 0 ? null : `ccsh not installed: ${CCSH_INSTALL}`
}

function buildSteps() {
  return [
    {
      name: 'coverage',
      tool: 'vitest',
      args: ['run', '--coverage', '--no-watch'],
      timeout: 10 * MINUTE,
    },
    fallow(
      'fallow-health',
      'health',
      ['health', '--coverage', `${OUT}/coverage/coverage-final.json`, '--since', dates.all],
      ['coverage'],
    ),
    ...WINDOWS.map((w) =>
      fallow(`fallow-hotspots-${w}`, `hotspots-${w}`, [
        'health',
        '--hotspots',
        '--since',
        dates[w],
      ]),
    ),
    ...['dupes', 'dead-code', 'architecture'].map((command) =>
      fallow(`fallow-${command}`, command, [command]),
    ),
    {
      name: 'fallow-security',
      tool: 'fallow',
      args: ['security', '--format', 'json', '-o', `${OUT}/fallow/security.json`, '--quiet'],
    },
    {
      name: 'fallow-viz',
      tool: 'fallow',
      args: ['viz', '--out', `${OUT}/fallow/viz.html`, '--no-open', '--quiet'],
    },
    eslint('eslint', 'json', 'report.json'),
    eslint('eslint-html', 'html', 'report.html'),
    // No needs: it runs when an input failed, and reads each one's outcome from results.
    {
      name: 'report-page',
      inProcess: () =>
        ReportPageWriter.write({
          outcomes: results,
          dates,
          windows: WINDOWS,
          out: OUT,
          root: process.cwd(),
        }),
    },
    ...buildCitySteps(),
  ]
}

function eslint(name, format, file) {
  const output = ['--format', format, '--output-file', `${OUT}/eslint/${file}`]
  return { name, tool: 'eslint', args: ['--config', 'eslint.report.config.mjs', ...output, 'src'] }
}

function fallow(name, file, args, needs) {
  const output = [
    '--format',
    'markdown',
    '-o',
    `${OUT}/fallow/${file}.md`,
    '--json-file',
    `${OUT}/fallow/${file}.json`,
  ]
  return { name, tool: 'fallow', args: [...args, ...output, '--quiet'], needs }
}

function buildCitySteps() {
  const city = (name, tool, args, needs, stdout) => ({
    name,
    tool,
    args,
    needs,
    stdout,
    city: true,
  })
  return [
    city('city-source', 'ccsh', [
      'unifiedparser',
      'src',
      '-e',
      SCOPE_REGEXES,
      '-o',
      `${WORK}/source.cc.json`,
    ]),
    city(
      'city-coverage',
      'ccsh',
      [
        'coverageimport',
        '--format=lcov',
        `${OUT}/coverage/lcov.info`,
        '-o',
        `${WORK}/coverage.cc.json`,
      ],
      ['coverage'],
    ),
    city(
      'city-files',
      'git',
      ['-c', 'core.quotepath=off', 'ls-files', '--', ...SCOPE],
      [],
      `${WORK}/files.txt`,
    ),
    ...WINDOWS.flatMap((w) => [
      city(
        `city-gitlog-${w}`,
        'git',
        [
          '-c',
          'core.quotepath=off',
          'log',
          '--numstat',
          '--raw',
          '--topo-order',
          '--reverse',
          '-m',
          `--since=${dates[w]}`,
          '--',
          ...SCOPE,
        ],
        [],
        `${WORK}/gitlog-${w}.txt`,
      ),
      city(
        `city-churn-${w}`,
        'ccsh',
        [
          'gitlogparser',
          'log-scan',
          '--git-log',
          `${WORK}/gitlog-${w}.txt`,
          '--repo-files',
          `${WORK}/files.txt`,
          '-o',
          `${WORK}/churn-${w}.cc.json`,
          '--silent',
        ],
        ['city-files', `city-gitlog-${w}`],
      ),
      // git paths start at the repo root and the other maps at src. Unaligned, merge asks on the terminal and hangs.
      city(
        `city-reroot-${w}`,
        'ccsh',
        [
          'modify',
          `${WORK}/churn-${w}.cc.json.gz`,
          '--set-root=/root/src',
          '-o',
          `${WORK}/rerooted-${w}.cc.json`,
        ],
        [`city-churn-${w}`],
      ),
      city(
        `city-map-${w}`,
        'ccsh',
        [
          'merge',
          `${WORK}/source.cc.json.gz`,
          `${WORK}/coverage.cc.json.gz`,
          `${WORK}/rerooted-${w}.cc.json`,
          '-o',
          `${OUT}/city/${w}.cc.json`,
        ],
        ['city-source', 'city-coverage', `city-reroot-${w}`],
      ),
    ]),
  ]
}

async function runStep(step) {
  const blocker = (step.needs ?? []).find((need) => !results.get(need).ran)
  if (step.city && cityBlocker) return record(step, { outcome: 'skipped', note: cityBlocker })
  if (blocker)
    return record(step, {
      outcome: 'skipped',
      note: `${blocker} did not run`,
      fatal: results.get(blocker).fatal,
    })
  const started = Date.now()
  const exit = await (step.inProcess ? runInProcess(step) : runProcess(step))
  return record(step, { ...classify(step, exit), seconds: (Date.now() - started) / 1000 })
}

function classify(step, { code, note }) {
  if (code === 0) return { outcome: 'ran', ran: true, code }
  if (code === 1 && FINDINGS_TOOLS.has(step.tool))
    return { outcome: 'ran with findings', ran: true, code }
  return { outcome: 'failed', fatal: true, code, note: note ?? `exit ${code}` }
}

function record(step, result) {
  results.set(step.name, { ran: false, fatal: false, code: '', seconds: 0, note: '', ...result })
  process.stdout.write(`${step.name}: ${results.get(step.name).outcome}\n`)
}

// The log holds only the error's stack, so it is empty when the step ran.
async function runInProcess(step) {
  try {
    await step.inProcess()
    writeFileSync(`${OUT}/logs/${step.name}.log`, '')
    return { code: 0 }
  } catch (error) {
    writeFileSync(`${OUT}/logs/${step.name}.log`, `${error.stack ?? error}\n`)
    return { code: 1, note: error.message }
  }
}

// Detached, so a timeout kills the whole group: ccsh is a shim that starts Java.
function runProcess(step) {
  const log = openSync(`${OUT}/logs/${step.name}.log`, 'w')
  const stdout = step.stdout ? openSync(step.stdout, 'w') : log
  const timeout = step.timeout ?? 2 * MINUTE
  return new Promise((resolve) => {
    const child = spawn(step.tool, step.args, { stdio: ['ignore', stdout, log], detached: true })
    let timedOut = false
    const timer = setTimeout(() => {
      timedOut = true
      killGroup(child)
    }, timeout)
    running = child
    let finished = false
    const finish = (exit) => {
      if (finished) return
      finished = true
      running = null
      clearTimeout(timer)
      ;[...new Set([log, stdout])].forEach((fd) => closeSync(fd))
      resolve(exit)
    }
    child.once('error', (error) => finish({ code: null, note: error.message }))
    child.once('exit', (code, signal) =>
      finish({ code, note: timedOut ? `stopped after ${timeout / 1000}s` : (signal ?? undefined) }),
    )
  })
}

function killGroup(child) {
  try {
    if (child?.pid) process.kill(-child.pid, 'SIGKILL')
  } catch {
    // Already gone, or never started.
  }
}

function printSummary() {
  const rows = [
    ['step', 'outcome', 'exit', 'seconds', 'note'],
    ...[...results].map(([name, r]) => [
      name,
      r.outcome,
      String(r.code ?? ''),
      r.seconds.toFixed(1),
      r.note,
    ]),
  ]
  const widths = rows[0].map((_, column) => Math.max(...rows.map((row) => row[column].length)))
  const table = rows.map((row) =>
    row
      .map((cell, column) => cell.padEnd(widths[column]))
      .join('  ')
      .trimEnd(),
  )
  const windows = WINDOWS.map((w) => `${w} since ${dates[w]}`)
  const summary = ['Churn windows: ' + windows.join(', '), '', ...table, ''].join('\n')
  writeFileSync(`${OUT}/summary.txt`, summary)
  process.stdout.write(`\n${summary}`)
  ;[...results].filter(([, r]) => r.outcome === 'failed').forEach(([name]) => printLogTail(name))
}

function printLogTail(name) {
  const lines = readFileSync(`${OUT}/logs/${name}.log`, 'utf8')
    .trimEnd()
    .split('\n')
    .filter(Boolean)
    .slice(-20)
  process.stdout.write(
    `\n--- ${name}: last ${lines.length} lines of ${OUT}/logs/${name}.log\n${lines.join('\n')}\n`,
  )
}

function git(args) {
  return spawnSync('git', args, { encoding: 'utf8' }).stdout ?? ''
}
