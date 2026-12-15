#!/usr/bin/env node
// bun run report: every code health tool in turn, into reports/. It fails only when a
// tool could not run, never on findings. docs/developer/3-code-health-report.md has more.
import { spawn, spawnSync } from 'node:child_process'
import { closeSync, mkdirSync, openSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { ReportPageWriter } from '../report-page/report-page-writer.mjs'
import { ReportConfig } from '../runner/report-config.mjs'

const ROOT = process.cwd()
const settings = await loadSettings()
const OUT = settings.outDir
const MINUTE = 60_000
const WINDOWS = ['week', 'month', 'quarter', 'year', 'all']
// fallow and ESLint exit 1 for findings and 2 for an error; the rest exit non-zero only on failure.
const FINDINGS_TOOLS = new Set(['fallow', 'eslint'])

const dates = getWindowDates()
const results = new Map()
let running = null

process.on('SIGINT', () => {
  killGroup(running)
  process.exit(130)
})
rmSync(OUT, { recursive: true, force: true })
;['logs', 'fallow', 'eslint'].forEach((dir) => mkdirSync(`${OUT}/${dir}`, { recursive: true }))
await buildSteps().reduce((previous, step) => previous.then(() => runStep(step)), Promise.resolve())
printSummary()
process.exit([...results.values()].some((result) => result.fatal) ? 1 : 0)

// A wrong config could point outDir at source, so every problem stops the run before anything is deleted.
async function loadSettings() {
  const raw = await loadRawConfig()
  const problems = ReportConfig.findProblems(raw, ROOT)
  if (problems.length > 0) exitWithConfigProblems(problems)
  return ReportConfig.applyDefaults(raw)
}

async function loadRawConfig() {
  try {
    const raw = await ReportConfig.load(ROOT)
    if (raw === null)
      process.stdout.write('No report.config.mjs, so every setting takes its default.\n')
    return raw ?? {}
  } catch (error) {
    return exitWithConfigProblems([`could not load: ${error.message}`])
  }
}

function exitWithConfigProblems(problems) {
  process.stderr.write(
    `report.config.mjs:\n${problems.map((problem) => `  ${problem}\n`).join('')}`,
  )
  process.exit(1)
}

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
          root: ROOT,
          config: settings,
        }),
    },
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

async function runStep(step) {
  const blocker = (step.needs ?? []).find((need) => !results.get(need).ran)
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

// Detached, so a timeout kills the whole group, not only a shim that started the real tool.
function runProcess(step) {
  const log = openSync(`${OUT}/logs/${step.name}.log`, 'w')
  const timeout = step.timeout ?? 2 * MINUTE
  return new Promise((resolve) => {
    const child = spawn(step.tool, step.args, { stdio: ['ignore', log, log], detached: true })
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
      closeSync(log)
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
