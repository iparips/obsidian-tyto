import { TokenUsage } from '../../../model/providers/models/token-usage'

// How a spend figure reads on a page: a thousands separator, and dollars to three places.
export class SpendText {
  static number(figure: number): string {
    return figure.toLocaleString('en-US', { maximumFractionDigits: 1 })
  }

  static count(figure: number, noun: string): string {
    return `${SpendText.number(figure)} ${noun}${figure === 1 ? '' : 's'}`
  }

  static dollars(usd: number): string {
    return `$${usd.toFixed(3)}`
  }

  static describeTokens(tokens: TokenUsage): string {
    return `${SpendText.number(tokens.prompt)} prompt and ${SpendText.number(tokens.completion)} completion tokens`
  }
}
