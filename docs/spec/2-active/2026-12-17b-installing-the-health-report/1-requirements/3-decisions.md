---
created: 2026-12-17
updated: 2026-12-17
---

# Decisions: Installing The Code Health Report

No decision is open. The [library's extraction spec](../../../../../../tyto-code-health-js/docs/spec/3-archived/2026-12-16-extracting-the-library/index.md) settled the questions that reach Tyto: it installs from a git tag rather than npm, and priorities.md names tyto-code-health.

## Assumptions

- CI on Linux installs the package from GitHub as macOS does, where a rehearsal in a scratch clone passed the frozen install, verify and the report. If CI's install fails, the fix is in the workflow or the lockfile, not in this change's code.
- GitHub keeps serving the tag. bun.lock pins the commit and its hash, so a moved tag does not change what installs, but a deleted repo would break every fresh install.
