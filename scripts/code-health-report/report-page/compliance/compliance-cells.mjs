import { FileFindings } from '../file-findings.mjs'
import { PageDataTables } from '../page-data-tables.mjs'

const NOT_IN_SCOPE = { state: 'notInScope' }

// The judge's part of each file's cells: its findings, and a note for each file it passed over.
export class ComplianceCells {
  // Each null when the judge did not run.
  static collectSources(compliance) {
    return {
      compliance: compliance ? FileFindings.fromJudge(compliance) : null,
      unjudged: compliance ? PageDataTables.mapByPath(compliance.skipped, 'reason') : null,
    }
  }

  // A file the judge passed over reads as not judged, never as clean.
  static buildUnjudgedCell(file, unjudged) {
    const reason = unjudged?.get(file.path)
    if (reason === undefined) return {}
    return { compliance: { ...NOT_IN_SCOPE, note: `Not judged: ${reason}.` } }
  }
}
