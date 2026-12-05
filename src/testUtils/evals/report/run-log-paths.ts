import { EvalCase } from '../case/eval-case'

// Where a failed run's log and transcript sit inside a results folder.
export class RunLogPaths {
  static getLogPath(evalCase: EvalCase, runNumber: number): string {
    return `${evalCase.group}/${evalCase.id}/run-${runNumber}.md`
  }

  static getTranscriptPath(evalCase: EvalCase, runNumber: number): string {
    return `${evalCase.group}/${evalCase.id}/run-${runNumber}-transcript.md`
  }
}
