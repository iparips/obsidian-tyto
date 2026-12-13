---
created: 2026-12-13
updated: 2026-12-13
---

# Reviews: Requirements

## Requirements Review

2026-12-13. The reviewer said not ready; after the fixes below, ready, with D7 open and non-blocking for the design to take its recommendation unless the user answers.

### Req-1: D5 misstates ESLint's defaults and credits the skill with chosen limits [fixed]

D5's scenario claimed ESLint's defaults flag little; run on ESLint 9.39.5 they flag a 141-line function (max 50) and six parameters (max 3). The skill names no complexity or parameter limit, and its line limit says nothing of skipping blanks.

Fixed: D5 lists ESLint's real defaults, a scenario they disagree on, and marks complexity 10 and max-params 4 as chosen limits.

### Req-2: fallow viz lenses and coverage provenance unverified [fixed]

The acceptance check named viz lenses and a coverage note the research did not show. The lenses are confirmed by fallow's cli-reference.md in its repo (Overview, Unused, Duplication, Architecture, Health, Security), and security.md and architecture.md confirm those commands. The "estimated coverage" note belongs to the health output, per health.md, not to viz.

Fixed: the viz check names the Health, Duplication and Unused lenses; a separate check reads the health output for the estimated-coverage note.

### Req-3: CodeCharta metric names and Node requirement unverified [fixed]

The city check used loose metric names, and the setup omitted Node. CodeCharta's UnifiedParser AttributeDescriptors.kt defines rloc and max_complexity_per_function; line_coverage and number_of_commits are in its importer and parser sources. codecharta-analysis requires Node 22.19 or newer.

Fixed: the check uses the exact metric names, and the setup names Node 22.19.

### Req-4: Report config silent on tests, declaration-only files and the folder limit [parked]

research/06-rule-flags.md says tests follow their own skill and declaration-only files are exempt; the requirements said neither, and dropped the 10-files-per-folder limit without saying so.

Parked: the test and exemption question became D7, recommending src only and no exemption list. The folder limit is now named out of scope.

### Req-5: fallow's exit code 1 means findings, not failure [fixed]

fallow's README says exit 1 means findings and 2 a runtime error, so treating any non-zero exit as a failure would break the report's rule.

Fixed: In Scope says a tool signalling findings through its exit code has not failed.
