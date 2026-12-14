---
created: 2026-12-14
updated: 2026-12-14
---

# Design Prompt

Hands the design of the health report page to a fresh session.

```text
Design the health report page specified in docs/spec/2-active/2026-12-14-health-report-page. This is design only: write no production code, change nothing outside the spec folder, and add nothing to package.json.

Read in this order: 1-index.md, 2-requirements.md, 3-decisions.md, 4-acceptance-criteria.md, 9-reviews-requirements.md. Then the spec it builds on, docs/spec/2-active/2026-12-13-code-health-report/design/2-report-script.md, and scripts/report.mjs.

The change: bun run report gains a step writing reports/index.html, a self-contained three-pane page. A collapsible tree on the left, a treemap in the middle coloured by one category with a second hatched over it, and finding details on the right. It joins fallow's JSON, the ESLint JSON, coverage-final.json and a per-window git log.

D1 to D5 are settled; implement them, do not reopen them. The requirements were reshaped after their one review, and Ilya chose not to review them again. Read them critically: where they contradict themselves or the code, fix the spec and say so.

Load the sdd skill and run its Write Design workflow, which ends with the design review and the build handover. Load code-generation before naming anything. Repo conventions are in AGENTS.md. The page is not plugin code: it adds no TypeScript classes under src and no runtime logging, so drop design-format.md's Logging section, and keep New interfaces to the script's modules and the data shape the page reads.

Verify before trusting, read on 2026-12-14 from a bun run report on main:
- fallow 3.57.0 JSON fields: health.json findings (exceeded, crap, line), file_scores (crap_max), hotspots per window; dupes.json clone_groups[].instances; dead-code.json unused_files, unused_exports, unused_types, unused_class_members; security.json security_findings.
- The viz's label rule, crap_max at 10 and 30, is in reports/fallow/viz.html. Whether the viz scores from estimated coverage, because the report passes it none, was not confirmed; check it, since it decides whether the viz and the page disagree.
- reports/coverage/src/<path>.html exists per file, so a relative link from reports/index.html works under file://.
- The city's git log steps only run when Java and ccsh are present, so the page needs its own change counts per window.

The decisions with teeth are two. First, the page's build: how the treemap is laid out and drawn with no new dependency, and whether the data is embedded in the HTML or beside it. Second, the ESLint and hotspot moderate and high levels, which D5 leaves to the design; derive them from today's spread and record the numbers.

Do not run bun run verify, which reformats the repo; run bunx prettier on the spec folder alone. Running bun run report is fine: reports/ is gitignored.

Unit tests: the data joining is the part worth testing. Plan it against a tests folder beside scripts/, and say how the suite picks it up, since vitest today runs src only.

If the spec is wrong, fix the spec and say so rather than designing around it.
```
