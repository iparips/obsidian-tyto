import {
  appendFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { ScopeFiles } from '../report-page/scope-files.mjs'
import { JudgeFindings } from './judge-findings.mjs'
import { JudgeLog } from './judge-log.mjs'
import { JudgePrompt } from './judge-prompt.mjs'
import { Rubric } from './rubric.mjs'

export const JUDGE_CONCURRENCY = 4

// The judge step's body: each changed file under the cap, judged against the rubric by an isolated claude.
export class BranchJudge {
  // ({ systemPromptFile, schema, workDir }) => a ClaudeCaller, since those exist only once judge has made them.
  constructor(callerFactoryFn) {
    this.callerFactoryFn = callerFactoryFn
  }

  // Writes judge/system-prompt.md, judge/findings.json and the log; throws naming each file it could not judge.
  async judge({ changeSet, settings, root, out, env, logFile }) {
    const rubric = Rubric.read(env)
    const dir = resolve(root, out, 'judge')
    mkdirSync(dir, { recursive: true })
    const systemPrompt = JudgePrompt.buildSystemPrompt(rubric.files, settings.judgeSkipRules)
    const systemPromptFile = join(dir, 'system-prompt.md')
    writeFileSync(systemPromptFile, systemPrompt)
    const rubricHash = JudgePrompt.hashSystemPrompt(systemPrompt)
    const rules = Rubric.listRules(rubric.files)
    const run = { changeSet, settings, rubric, rubricHash, rules, systemPromptFile, dir, logFile }
    const workDir = mkdtempSync(join(tmpdir(), 'code-health-judge-'))
    try {
      await this.judgeFiles(run, root, workDir)
    } finally {
      rmSync(workDir, { recursive: true, force: true })
    }
  }

  async judgeFiles(run, root, workDir) {
    const schema = JudgePrompt.buildSchema(run.rules)
    const caller = this.callerFactoryFn({ systemPromptFile: run.systemPromptFile, schema, workDir })
    const isTestFn = (path) => ScopeFiles.isTest(path, run.settings.testFiles)
    const files = run.changeSet.files.map((file) => BranchJudge.readChangedFile(file, root))
    const { judged, skipped } = BranchJudge.selectFiles(files, run.settings.judgeMaxFiles, isTestFn)
    const verdicts = await BranchJudge.askAll(judged, (file) =>
      BranchJudge.judgeFile(caller, file, isTestFn(file.path), run.rules),
    )
    const findings = BranchJudge.buildFindingsJson(run, verdicts, skipped)
    writeFileSync(join(run.dir, 'findings.json'), `${JSON.stringify(findings, null, 2)}\n`)
    const command = caller.describeCommand()
    appendFileSync(run.logFile, JudgeLog.render({ run, judged, skipped, command, verdicts }))
    BranchJudge.throwIfFailed(verdicts)
  }

  // An untracked file has no diff, so every one of its lines is the branch's.
  static readChangedFile(file, root) {
    const text = readFileSync(join(root, file.path), 'utf8')
    const lineCount = JudgePrompt.splitLines(text).length
    const every = Array.from({ length: lineCount }, (_, index) => index + 1)
    return { ...file, text, lineCount, changedLines: file.changedLines ?? every }
  }

  // Source before test files, then most changed lines, then path (D11). A file with none is not judged.
  static selectFiles(files, maxFiles, isTestFn) {
    const ordered = files
      .filter((file) => file.changedLines.length > 0)
      .sort(
        (a, b) =>
          Number(isTestFn(a.path)) - Number(isTestFn(b.path)) ||
          b.changedLines.length - a.changedLines.length ||
          a.path.localeCompare(b.path),
      )
    const capped = ordered
      .slice(maxFiles)
      .map(({ path }) => ({ path, reason: `past the ${maxFiles}-file cap` }))
    const unchanged = files
      .filter((file) => file.changedLines.length === 0)
      .map(({ path }) => ({ path, reason: 'no changed lines' }))
    const skipped = [...capped, ...unchanged].sort((a, b) => a.path.localeCompare(b.path))
    return { judged: ordered.slice(0, maxFiles), skipped }
  }

  // The first file alone, so its call writes the system prompt to the prompt cache for the rest.
  static async askAll(files, judgeFn) {
    const [first, ...rest] = files
    if (first === undefined) return []
    const head = await judgeFn(first)
    const batches = Array.from({ length: Math.ceil(rest.length / JUDGE_CONCURRENCY) }, (_, index) =>
      rest.slice(index * JUDGE_CONCURRENCY, (index + 1) * JUDGE_CONCURRENCY),
    )
    return batches.reduce(
      async (done, batch) => [...(await done), ...(await Promise.all(batch.map(judgeFn)))],
      Promise.resolve([head]),
    )
  }

  // A failed call is asked once more; screened is null when the second failed too (D12).
  static async judgeFile(caller, file, isTest, rules) {
    const prompt = JudgePrompt.buildFilePrompt(file, file.text, isTest)
    const first = await caller.ask(prompt)
    const attempts = first.answered ? [first] : [first, await caller.ask(prompt)]
    const last = attempts.at(-1)
    const screened = last.answered
      ? JudgeFindings.screen(last.findings, file, file.lineCount, rules)
      : null
    return { path: file.path, prompt, attempts, screened }
  }

  static buildFindingsJson({ changeSet, settings, rubricHash }, verdicts, skipped) {
    const answered = verdicts
      .filter((verdict) => verdict.screened !== null)
      .sort((a, b) => a.path.localeCompare(b.path))
    return {
      baseRevision: changeSet.baseRevision,
      mergeBase: changeSet.mergeBase,
      requestedModel: settings.judgeModel,
      model: verdicts.find((verdict) => verdict.screened !== null)?.attempts.at(-1).model ?? null,
      rubricHash,
      judged: answered.map(({ path, screened }) => ({ path, findings: screened.kept })),
      skipped,
    }
  }

  static throwIfFailed(verdicts) {
    const failed = verdicts.filter((verdict) => verdict.screened === null)
    if (failed.length === 0) return
    const names = failed.map(({ path, attempts }) => `${path} (${attempts.at(-1).reason})`)
    throw new Error(
      `could not judge ${failed.length} of ${verdicts.length} files: ${names.join(', ')}`,
    )
  }
}
