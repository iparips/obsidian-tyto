import { Dom } from './dom.mjs'

// The toolbar's closing line: when the report was made, against what, by which judge, and what did not run.
export class StatusLine {
  static create(data) {
    const notRun = Object.values(data.inputs).filter((input) => !input.ran)
    const parts = notRun.map((input) => `${input.step} ${input.outcome}`)
    return Dom.create('span', { class: 'status' }, [
      [
        `Generated ${data.generatedOn}`,
        ...StatusLine.describeChangeSet(data),
        ...StatusLine.describeJudge(data),
      ].join(' · '),
      ...(parts.length
        ? [Dom.create('span', { class: 'not-run', text: ` · Did not run: ${parts.join(', ')}` })]
        : []),
    ])
  }

  static describeChangeSet({ changeSet }) {
    if (!changeSet) return []
    const { baseRevision, mergeBase, fileCount } = changeSet
    return [
      `Against ${baseRevision} at ${mergeBase.slice(0, 7)}, ${fileCount} file${fileCount === 1 ? '' : 's'}`,
    ]
  }

  static describeJudge({ judge }) {
    return judge ? [`judged by ${judge.model}, rubric ${judge.rubricHash}`] : []
  }
}
