// bun run evals [--report] [vitest options]. Vitest rejects an option it does not
// know, so --report is taken off here and handed to the suite as EVAL_REPORT.
import { spawnSync } from 'node:child_process'

const args = process.argv.slice(2)
const report = args.includes('--report')
const vitestArgs = args.filter((arg) => arg !== '--report')

const result = spawnSync(
  'vitest',
  ['run', '--config', 'vite.evals.config.mts', '--reporter=verbose', '--no-watch', ...vitestArgs],
  { stdio: 'inherit', env: { ...process.env, ...(report ? { EVAL_REPORT: '1' } : {}) } },
)
process.exit(result.status ?? 1)
