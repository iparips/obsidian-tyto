import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { ChangeCounts } from './change-counts.mjs'
import { PageData } from './page-data.mjs'
import { PageHtml } from './page-html.mjs'
import { ReportInputs } from './report-inputs.mjs'

// The report-page step's whole body: read what ran, join it, and write reports/index.html.
export class ReportPageWriter {
  static async write({ outcomes, dates, windows, out, root }) {
    const inputs = ReportInputs.read(outcomes, windows, out, root)
    const changes = ChangeCounts.read(dates)
    const html = await PageHtml.build(PageData.build(inputs, changes, root, dates))
    writeFileSync(resolve(root, out, 'index.html'), html)
  }
}
