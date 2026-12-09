import { Seconds } from '../../../session/transcript/models/seconds'
import { ModelPrice } from '../eval-config'
import { CaseTally } from '../report/case-tally'
import { CaseSpend } from '../spend/case-spend'
import { MedianAndHighest } from '../spend/median-and-highest'
import { RefusalCounts } from '../spend/refusal-counts'
import { REFUSAL_KINDS, RefusalKinds } from '../spend/refusal-kinds'
import { RunSpend } from '../spend/run-spend'
import { SpendText } from '../spend/spend-text'

const HEADINGS = [
  'Case',
  'Prompt tokens',
  'Completion tokens',
  'Model calls',
  'Tool calls',
  'Model time',
  'Refusals',
]

// What each case spent, as summary.md and run-N.md print it. The Cost column and
// every cost figure are left out for a model with no price.
export class SpendMarkdown {
  // One group's cases, after that group's verdict table.
  static buildTable(tallies: readonly CaseTally[], price: ModelPrice | null): string {
    const headings = price === null ? HEADINGS : [...HEADINGS, 'Cost']
    return [
      `| ${headings.join(' | ')} |`,
      `| ${headings.map((heading) => '-'.repeat(heading.length)).join(' | ')} |`,
      ...tallies.map((tally) => SpendMarkdown.buildRow(tally, price)),
    ].join('\n')
  }

  // Empty where no run was recorded.
  static describeTotal(tallies: readonly CaseTally[], price: ModelPrice | null): string[] {
    const runs = tallies.flatMap((tally) => tally.getSpend().runs)
    if (runs.length === 0) return []
    const total = RunSpend.total(runs)
    // A run with no usage at all leaves the total short too, so it counts here.
    const partial = runs.filter((run) => run.callsWithoutUsage > 0).length
    const pieces = [
      SpendMarkdown.describeTotalTokens(total, partial),
      SpendText.count(total.modelCalls, 'model call'),
      SpendText.count(total.toolCalls, 'tool call'),
      `${Seconds.of(total.modelTimeMs)} of model time`,
      SpendText.count(total.refusals.getTotal(), 'refusal'),
      ...SpendMarkdown.describeCost(total, price),
    ]
    return [`Spent over ${SpendText.count(runs.length, 'run')}: ${pieces.join(', ')}.`]
  }

  static describeRun(spend: RunSpend, price: ModelPrice | null): string {
    const cost = SpendMarkdown.describeCost(spend, price).map((dollars) => `Cost ${dollars}.`)
    return [
      `${SpendText.count(spend.modelCalls, 'model call')}, ${SpendText.count(spend.toolCalls, 'tool call')}, ${Seconds.of(spend.modelTimeMs)} of model time.`,
      SpendMarkdown.describeRunTokens(spend),
      `Refusals: ${SpendMarkdown.describeRefusals(spend.refusals)}.`,
      ...cost,
    ].join(' ')
  }

  private static buildRow(tally: CaseTally, price: ModelPrice | null): string {
    const spend = tally.getSpend()
    const cells = [
      tally.evalCase.id,
      SpendMarkdown.describeTokenCell(spend.getPromptTokens(), spend.countPartialRuns()),
      SpendMarkdown.describeTokenCell(spend.getCompletionTokens(), 0),
      SpendMarkdown.describeCell(spend.getModelCalls(), SpendText.number),
      SpendMarkdown.describeCell(spend.getToolCalls(), SpendText.number),
      SpendMarkdown.describeCell(spend.getModelTimeMs(), Seconds.of),
      SpendMarkdown.describeRefusals(spend.getTotal().refusals),
      ...SpendMarkdown.buildCostCell(spend, price),
    ]
    return `| ${cells.join(' | ')} |`
  }

  private static buildCostCell(spend: CaseSpend, price: ModelPrice | null): string[] {
    if (price === null) return []
    return [SpendMarkdown.describeCell(spend.getCostUsd(price), SpendText.dollars)]
  }

  private static describeTokenCell(figures: MedianAndHighest | null, partialRuns: number): string {
    const partial = partialRuns > 0 ? `, ${partialRuns} partial` : ''
    return SpendMarkdown.describeCell(figures, SpendText.number) + partial
  }

  private static describeCell(
    figures: MedianAndHighest | null,
    formatFn: (figure: number) => string,
  ): string {
    if (figures === null) return 'unknown'
    return `${formatFn(figures.median)} / ${formatFn(figures.highest)}`
  }

  private static describeRefusals(refusals: RefusalCounts): string {
    const met = REFUSAL_KINDS.filter((kind) => refusals.getCount(kind) > 0)
    if (met.length === 0) return 'none'
    return met.map((kind) => `${RefusalKinds.describe(kind)} ${refusals.getCount(kind)}`).join(', ')
  }

  private static describeTotalTokens(total: RunSpend, partialRuns: number): string {
    if (total.tokens === null) return 'tokens unknown'
    const partial = partialRuns > 0 ? ` (${SpendText.count(partialRuns, 'run')} partial)` : ''
    return `${SpendText.describeTokens(total.tokens)}${partial}`
  }

  private static describeRunTokens(spend: RunSpend): string {
    if (spend.tokens === null) return 'Tokens unknown: no call carried usage.'
    const missing = spend.isPartial()
      ? `, ${SpendText.count(spend.callsWithoutUsage, 'call')} without usage`
      : ''
    return `${SpendText.describeTokens(spend.tokens)}${missing}.`
  }

  private static describeCost(spend: RunSpend, price: ModelPrice | null): string[] {
    const cost = price === null ? null : spend.getCostUsd(price)
    return cost === null ? [] : [SpendText.dollars(cost)]
  }
}
