import { TranscriptSource } from '../models/transcript-source'
import { LocalTimestamp } from '../../models/local-timestamp'
import { Seconds } from '../models/seconds'
import { StreamMedians } from '../models/stream-medians'
import { TokenRate } from '../models/token-rate'

// The table opening the transcript. The settings are here because they decide
// which sections the system prompt carries, so a transcript read months later
// says what the model was working with. The API key is never one of them.
export class TranscriptMetadata {
  static build(source: TranscriptSource): string[] {
    return [
      '## Session metadata',
      '',
      '| Field | Value |',
      '| --- | --- |',
      ...TranscriptMetadata.rows(source).map(([field, value]) => `| ${field} | ${value} |`),
    ]
  }

  private static rows(source: TranscriptSource): [string, string][] {
    const { session } = source
    const { settings } = session
    return [
      ['Copied', LocalTimestamp.of(session.copiedAt)],
      ['Plugin', `Tyto ${session.pluginVersion}`],
      ['Note', session.notePath ?? 'no note open'],
      ['Model', settings.editModel],
      ['Reasoning', settings.reasoningEffort || 'model default'],
      ['Search', settings.searchEnabled ? 'enabled' : 'disabled'],
      ['Open', settings.openMode],
      ['Skills', settings.skillsPath || 'disabled'],
      ['Commands', TranscriptMetadata.commands(settings.commandAllowList)],
      ['Turns', TranscriptMetadata.turns(source)],
      ['Model time', TranscriptMetadata.modelTime(source)],
    ]
  }

  private static commands(allowList: readonly string[]): string {
    return allowList.length === 0 ? 'none' : allowList.join(', ')
  }

  private static turns(source: TranscriptSource): string {
    const turns = source.entries.filter((item) => item.kind === 'turn').length
    return `${TranscriptMetadata.count(turns, 'conversation turn')}, ${TranscriptMetadata.count(source.record.steps.length, 'turn step')}`
  }

  // Failed and cancelled calls count: a call that hung and errored is the
  // strongest evidence of a slow provider.
  private static modelTime(source: TranscriptSource): string {
    const durations = source.record.steps
      .flatMap((step) =>
        step.response.providerCall ? [step.response.providerCall.durationMs] : [],
      )
      .sort((a, b) => a - b)
    if (durations.length === 0) return 'none timed'
    const total = durations.reduce((sum, duration) => sum + duration, 0)
    return `${TranscriptMetadata.count(durations.length, 'call')}: ${Seconds.of(total)} total, ${Seconds.of(TranscriptMetadata.median(durations))} median, ${Seconds.of(durations[durations.length - 1])} slowest${TranscriptMetadata.streamMedians(source)}`
  }

  // Each piece left out where no call reached its figure, so a session that never streamed reads as before.
  private static streamMedians(source: TranscriptSource): string {
    const medians = StreamMedians.of(
      source.record.steps.flatMap((step) =>
        step.response.providerCall ? [step.response.providerCall] : [],
      ),
    )
    const firstAnswer =
      medians.firstAnswerMs === null
        ? []
        : [`first answer ${Seconds.of(medians.firstAnswerMs)} median`]
    const rate =
      medians.outputTokensPerSecond === null
        ? []
        : [`${TokenRate.of(medians.outputTokensPerSecond)} median`]
    return [...firstAnswer, ...rate].map((piece) => `, ${piece}`).join('')
  }

  // Of an even count, the mean of the middle two.
  private static median(sorted: readonly number[]): number {
    const middle = Math.floor(sorted.length / 2)
    if (sorted.length % 2 === 1) return sorted[middle]
    return (sorted[middle - 1] + sorted[middle]) / 2
  }

  private static count(total: number, noun: string): string {
    return `${total} ${noun}${total === 1 ? '' : 's'}`
  }
}
