---
created: 2026-12-15
updated: 2026-12-15
---

# Review: Code Health Report Library Requirements

## Requirements Review

2026-12-15, verdict not ready. Five findings fixed, two parked as D6 and D7. The user answered both the same day, so the requirements are ready.

### Req-1: Tyto's ESLint rule ids stay in the library's ranking [parked]

scripts/report-page/priority-ranking.mjs:15-21 weighs naming-convention and no-restricted-syntax at 3, and priorities-markdown.mjs prints their label in the score line. That contradicts D4, and In Scope removed only the describe-callbacks note.

Parked: D6, which ESLint rules weigh lighter.

### Req-2: Switching coverage off also drops fallow health [parked]

scripts/report.mjs:56-61 gives fallow-health needs: ['coverage'], and runStep skips a step whose need did not run. The switched-off scenario expected only coverage to be missing, and which steps can be switched off was unstated.

Parked: D7, whether health runs without coverage. In Scope now names the switchable steps, and the scenario follows D7's recommendation.

### Req-3: Installing by path lets scratch-repo checks pass falsely [fixed]

A folder install is a symlink, so the package resolves its imports from Tyto's node_modules; the reviewer showed this with a scratch test. The no-fallow and ESLint-plugin checks would then pass on Tyto's copies.

Fixed: Setup installs a packed copy, built first.

### Req-4: fallow-type-aware and Tyto's own fallow unaddressed [fixed]

.fallowrc.jsonc enables typeAware, and fallow's README requires the companion at the same version. Sub-spec 6 of 2026-12-14b puts fallow into verify and CI, so Tyto still needs fallow of its own.

Fixed: the library owns both at one pin, and In Scope says Tyto keeps its own fallow, whose pin may differ.

### Req-5: Coverage folder missing from the assumptions to lift [fixed]

vite.config.mts:26 sets reportsDirectory to reports/coverage, and its reporter list carries the json the runner reads. Another output folder would leave coverage behind.

Fixed: In Scope lifts the folder and reporter, passed to Vitest by the library.

### Req-6: Publishing, the library's tests and the bundle check unscoped [fixed]

A designer would otherwise pull in npm publishing, guess where the tests run once they move, and leave D3's stale-bundle check to chance.

Fixed: publishing and versioning are Out of Scope; In Scope keeps the tests in bun run test and has verify fail on a stale bundle.

### Req-7: Line count wrong [fixed]

Motivation said 4,600 lines; the runner and report-page less tests come to 2,824.

Fixed: 2,800.
