---
created: 2026-12-14
updated: 2026-12-14
---

# Prompt: Requirements For Fixing The Report Findings

```text
Write the requirements for fixing the code health report's findings, in this spec folder: docs/spec/2-active/2026-12-14b-fixing-report-findings. Load the sdd skill and follow its Write Requirements workflow.

Start from reports/priorities.md. bun run report writes it: every source file with a finding, ranked by score into Priority 1 (fix first), 2 (fix next) and 3 (fix when passing), each file's findings worst first with line numbers. Run bun run report first so it is fresh. reports/index.html shows the same data on a map.

How the report was built, and how a file is scored, are in the archived specs: docs/spec/3-archived/2026-12-14-health-report-page (design/8-priorities.md has the weights and priority bands) and docs/spec/3-archived/2026-12-13-code-health-report (the tools and eslint.report.config.mjs).

The decisions worth settling in 1-requirements/4-decisions.md:
- Which priority sections are in scope. Priority 1 and 2 are 32 files today.
- Whether each rule, once its findings are at zero, becomes an error in the main lint or fallow's own checks, so it cannot creep back. Rules left with findings could instead get a per-file ratchet against a committed baseline.
- How to treat the two low-severity fallow security findings, a fetch to a fixed origin and a dangerouslySetInnerHTML, which may be false positives to suppress with a stated reason rather than code to change.
- Whether the work is one spec or several, grouped by package or by rule, given it spans most of src.

The fixes are refactors: behaviour must not change. A rename or a split must keep the architecture rules in docs/developer/architecture/1-overview.md and the code-generation skill's rules.
```
