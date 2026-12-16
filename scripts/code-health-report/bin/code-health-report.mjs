#!/usr/bin/env node
// code-health-report: every code health tool in turn, into outDir. It fails only when a
// tool could not run, never on findings. The package's README.md has more.
import { spawn, spawnSync } from 'node:child_process'
import {
  appendFileSync,
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { fileURLToPath } from 'node:url'
import { BranchJudge } from '../judge/branch-judge.mjs'
import { ClaudeCaller } from '../judge/claude-caller.mjs'
import { JudgeLogin } from '../judge/judge-login.mjs'
import { ReportPageWriter } from '../report-page/report-page-writer.mjs'
import { ScopeFiles } from '../report-page/scope-files.mjs'
import { ChangeSet } from '../runner/change-set.mjs'
import { ReportConfig } from '../runner/report-config.mjs'
import { ReportDoctor } from '../runner/report-doctor.mjs'
import { ReportSteps } from '../runner/report-steps.mjs'
import { RunArguments } from '../runner/run-arguments.mjs'
import { SetupFacts } from '../runner/setup-facts.mjs'
import { StepOutcomes } from '../runner/step-outcomes.mjs'
import { ToolPaths } from '../runner/tool-paths.mjs'

const ROOT = process.cwd()
const PACKAGE_DIR = fileURLToPath(new URL('..', import.meta.url))
const MINUTE = 60_000
const WINDOWS = ['week', 'month', 'quarter', 'year', 'all']

const { doctor: isDoctor, baseRevision } = readArguments()
const { raw, problems } = await readConfig()
const tools = ToolPaths.resolve(ROOT, import.meta.url)
if (isDoctor) diagnose(raw, problems)
// A wrong config could point outDir at source, so every problem stops the run before anything is deleted.
if (problems.length > 0) exitWithConfigProblems(problems)
if (raw === null)
  process.stdout.write('No report.config.mjs, so every setting takes its default.\n')
const settings = ReportConfig.applyDefaults(raw ?? {})
printSetup(settings)
const changeSet = baseRevision === null ? null : readChangeSet(baseRevision)
const OUT = settings.outDir
const dates = getWindowDates()
const results = new Map()
let running = null

process.on('SIGINT', () => {
  killGroup(running)
  process.exit(130)
})
rmSync(OUT, { recursive: true, force: true })
;['logs', 'fallow', 'eslint', 'judge'].forEach((dir) =>
  mkdirSync(`${OUT}/${dir}`, { recursive: true }),
)
await buildSteps().reduce((previous, step) => previous.then(() => runStep(step)), Promise.resolve())
printSummary()
process.exit([...results.values()].some((result) => result.fatal) ? 1 : 0)

function readArguments() {
  const parsed = RunArguments.parse(process.argv.slice(2))
  if (parsed.problems.length > 0) {
    process.stderr.write(parsed.problems.map((problem) => `${problem}\n`).join(''))
    process.exit(1)
  }
  return parsed
}

// Before outDir is deleted, so an unknown revision leaves the last report in place.
function readChangeSet(revision) {
  const mergeBase = ChangeSet.resolveMergeBase(ROOT, revision)
  if (mergeBase === null) {
    process.stderr.write(
      `--base ${revision}: git finds no merge base with HEAD; fetch it or check its name\n`,
    )
    process.exit(1)
  }
  try {
    return ChangeSet.read({
      root: ROOT,
      sourceRoot: settings.sourceRoot,
      baseRevision: revision,
      mergeBase,
      isInScopeFn: (path) => ScopeFiles.isInScope(path, settings),
    })
  } catch (error) {
    process.stderr.write(`--base ${revision}: ${error.message}\n`)
    process.exit(1)
  }
}

// A load error is reported alone, since there is no object to check further.
async function readConfig() {
  try {
    const raw = await ReportConfig.load(ROOT)
    return { raw, problems: ReportConfig.findProblems(raw ?? {}, ROOT) }
  } catch (error) {
    return { raw: null, problems: [`could not load: ${error.message}`] }
  }
}

function exitWithConfigProblems(problems) {
  process.stderr.write(
    `report.config.mjs:\n${problems.map((problem) => `  ${problem}\n`).join('')}`,
  )
  process.exit(1)
}

// Writes and deletes nothing, and exits 1 when a check failed or the config has a problem.
function diagnose(raw, problems) {
  const settings = problems.length > 0 ? null : ReportConfig.applyDefaults(raw ?? {})
  const checks = examineSetup(settings)
  process.stdout.write(
    ReportDoctor.renderDiagnosis({ checks, raw, settings, problems, baseRevision }),
  )
  process.exit(ReportDoctor.hasFailures(checks) || problems.length > 0 ? 1 : 0)
}

// A failed check costs the steps that need it, not the run.
function printSetup(settings) {
  const lines = ReportDoctor.renderSetupLines(examineSetup(settings))
  if (lines.length > 0) process.stdout.write(`${lines.join('\n')}\n\n`)
}

function examineSetup(settings) {
  const facts = SetupFacts.read(ROOT, PACKAGE_DIR, tools, process.env)
  return ReportDoctor.examine({ settings, tools, facts, root: ROOT, baseRevision })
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
    ...ReportSteps.build({ settings, dates, windows: WINDOWS, tools }),
    buildJudgeStep(),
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
          changeSet,
        }),
    },
  ]
}

// After the tool steps, so a slow judge never holds them up; before report-page, which reads it.
function buildJudgeStep() {
  const judge = new BranchJudge(
    (options) =>
      new ClaudeCaller({
        ...options,
        model: settings.judgeModel,
        command: tools.claude,
        env: JudgeLogin.buildEnv(process.env),
      }),
  )
  return {
    name: 'judge',
    tool: 'claude',
    disabledCondition: baseRevision === null || !settings.steps.judge,
    disabledReason: baseRevision === null ? 'runs only with --base' : undefined,
    missing: tools.claude ? null : 'claude',
    inProcess: (logFile) =>
      judge.judge({ changeSet, settings, root: ROOT, out: OUT, env: process.env, logFile }),
  }
}

async function runStep(step) {
  if (step.disabledCondition) return record(step, StepOutcomes.switchedOff(step.disabledReason))
  if (step.missing) return record(step, StepOutcomes.toolNotFound(step, ROOT))
  const blocker = (step.needs ?? []).find((need) => !results.get(need).ran)
  if (blocker)
    return record(step, {
      outcome: 'skipped',
      note: `${blocker} did not run`,
      fatal: results.get(blocker).fatal,
    })
  const started = Date.now()
  const exit = await (step.inProcess ? runInProcess(step) : runProcess(step))
  return record(step, {
    ...StepOutcomes.classify(step, exit),
    seconds: (Date.now() - started) / 1000,
  })
}

function record(step, result) {
  results.set(step.name, { ran: false, fatal: false, code: '', seconds: 0, note: '', ...result })
  process.stdout.write(`${step.name}: ${results.get(step.name).outcome}\n`)
}

// The step writes its own log, if it keeps one, and a failure appends the error's stack to it.
async function runInProcess(step) {
  const logFile = `${OUT}/logs/${step.name}.log`
  writeFileSync(logFile, '')
  try {
    await step.inProcess(logFile)
    return { code: 0 }
  } catch (error) {
    appendFileSync(logFile, `${error.stack ?? error}\n`)
    return { code: 1, note: error.message }
  }
}

// Detached, so a timeout kills the whole group, not only a shim that started the real tool.
function runProcess(step) {
  const log = openSync(`${OUT}/logs/${step.name}.log`, 'w')
  const timeout = step.timeout ?? 2 * MINUTE
  return new Promise((resolve) => {
    const child = spawn(step.command, step.args, {
      stdio: ['ignore', log, log],
      detached: true,
      env: { ...process.env, ...step.env },
    })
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
  const summary = [
    'Churn windows: ' + windows.join(', '),
    ...describeChangeSet(),
    '',
    ...table,
    '',
  ].join('\n')
  writeFileSync(`${OUT}/summary.txt`, summary)
  process.stdout.write(`\n${summary}`)
  // A step whose tool was not found has no log, and its note already says why.
  ;[...results]
    .filter(([name, r]) => r.outcome === 'failed' && existsSync(`${OUT}/logs/${name}.log`))
    .forEach(([name]) => printLogTail(name))
}

function describeChangeSet() {
  if (changeSet === null) return []
  const count = changeSet.files.length
  const files = `${count} file${count === 1 ? '' : 's'}`
  const base = `${changeSet.baseRevision}, merge base ${changeSet.mergeBase.slice(0, 7)}`
  return [`Change set: ${files} changed against ${base}.`]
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
