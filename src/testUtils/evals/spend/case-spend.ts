import { ModelPrice } from '../eval-config'
import { RunRecord } from '../run/run-record'
import { MedianAndHighest } from './median-and-highest'
import { RunSpend } from './run-spend'

// A case's runs, errored ones included. Each figure is null only where no run has one.
export class CaseSpend {
  private constructor(readonly runs: readonly RunSpend[]) {}

  static of(records: readonly RunRecord[]): CaseSpend {
    return new CaseSpend(records.map((record) => RunSpend.of(record)))
  }

  getPromptTokens(): MedianAndHighest | null {
    return this.getFigure((run) => run.tokens?.prompt ?? null)
  }

  getCompletionTokens(): MedianAndHighest | null {
    return this.getFigure((run) => run.tokens?.completion ?? null)
  }

  getModelCalls(): MedianAndHighest | null {
    return this.getFigure((run) => run.modelCalls)
  }

  getToolCalls(): MedianAndHighest | null {
    return this.getFigure((run) => run.toolCalls)
  }

  getModelTimeMs(): MedianAndHighest | null {
    return this.getFigure((run) => run.modelTimeMs)
  }

  getCostUsd(price: ModelPrice): MedianAndHighest | null {
    return this.getFigure((run) => run.getCostUsd(price))
  }

  countPartialRuns(): number {
    return this.runs.filter((run) => run.isPartial()).length
  }

  getTotal(): RunSpend {
    return RunSpend.total(this.runs)
  }

  private getFigure(figureFn: (run: RunSpend) => number | null): MedianAndHighest | null {
    return MedianAndHighest.of(this.runs.map(figureFn))
  }
}
