import { spawnSync } from 'node:child_process'

// Commits per file in each window, run without --follow, so a file counts under its current path only.
export class ChangeCounts {
  static read(dates) {
    return Object.fromEntries(
      Object.entries(dates).map(([window, since]) => [window, ChangeCounts.readWindow(since)]),
    )
  }

  static readWindow(since) {
    const log = spawnSync(
      'git',
      [
        '-c',
        'core.quotepath=off',
        'log',
        '--no-merges',
        `--since=${since}`,
        '--format=',
        '--name-only',
        '--',
        'src',
      ],
      { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
    )
    return log.status === 0 ? ChangeCounts.parse(log.stdout) : null
  }

  // --name-only names a path once per commit, so each line is one commit touching that path.
  static parse(nameOnlyLog) {
    return nameOnlyLog
      .split('\n')
      .filter((line) => line !== '')
      .reduce((counts, path) => counts.set(path, (counts.get(path) ?? 0) + 1), new Map())
  }
}
