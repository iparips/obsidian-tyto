// The keyed tables PageData builds from: one entry per window, per path, or per change window's status.
export class PageDataTables {
  static getChangeStatuses(changes) {
    return Object.fromEntries(
      Object.entries(changes).map(([w, counts]) => {
        const step = `changes-${w}`
        const failed = { ran: false, step, outcome: 'failed', note: 'git log failed' }
        return [step, counts ? { ran: true, step, outcome: 'ran', note: '' } : failed]
      }),
    )
  }

  static perWindow(windows, buildFn) {
    return Object.fromEntries(windows.map((w) => [w, buildFn(w)]))
  }

  // fallow leaves an empty array out of its JSON.
  static mapByPath(entries = [], field) {
    return new Map(entries.map((entry) => [entry.path, entry[field]]))
  }
}
