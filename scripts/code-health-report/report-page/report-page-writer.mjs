import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { ChangeCounts } from './change-counts.mjs'
import { FindingWeights } from './finding-weights.mjs'
import { PageData } from './page-data.mjs'
import { PageHtml } from './page-html.mjs'
import { PrioritiesMarkdown } from './priorities-markdown.mjs'
import { ReportInputs } from './report-inputs.mjs'

// The report-page step's whole body: read what ran, join it, and write the page and priorities.
export class ReportPageWriter {
  static async write({ outcomes, dates, windows, out, root, config, changeSet }) {
    const inputs = ReportInputs.read({ outcomes, windows, out, root, config, changeSet })
    const changes = ChangeCounts.read(dates, config.sourceRoot, root)
    const data = PageData.build(inputs, changes, root, dates)
    writeFileSync(resolve(root, out, 'index.html'), PageHtml.build(data))
    writeFileSync(
      resolve(root, out, 'priorities.md'),
      PrioritiesMarkdown.render(data, new FindingWeights(config.eslintRuleWeights)),
    )
  }
}
