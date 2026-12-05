import { EvalCase } from '../case/eval-case'
import { GivenSection } from '../results/given-section'
import { HtmlText } from './html-text'

// The run log's Given section as HTML: its bullets as a list, its fenced notes as blocks.
export class GivenHtml {
  static build(evalCase: EvalCase): string {
    const parts: string[] = []
    let fence: string[] | null = null
    GivenSection.build(evalCase).forEach((line) => {
      if (fence !== null && line === '```') {
        parts.push(`<pre>${HtmlText.escape(fence.join('\n'))}</pre>`)
        fence = null
      } else if (fence !== null) fence.push(line)
      else if (line.startsWith('```')) fence = []
      else if (line !== '') parts.push(GivenHtml.buildLine(line))
    })
    return GivenHtml.wrapBullets(parts).join('\n')
  }

  private static buildLine(line: string): string {
    if (line.startsWith('- ')) return `<li>${HtmlText.escape(line.slice(2))}</li>`
    return `<p>${HtmlText.escape(line)}</p>`
  }

  // The bullets always come first, so one list holds them all.
  private static wrapBullets(parts: readonly string[]): string[] {
    const bullets = parts.filter((part) => part.startsWith('<li>'))
    return ['<ul>', ...bullets, '</ul>', ...parts.filter((part) => !part.startsWith('<li>'))]
  }
}
