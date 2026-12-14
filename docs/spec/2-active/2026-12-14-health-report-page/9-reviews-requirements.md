---
created: 2026-12-14
updated: 2026-12-14
---

# Reviews: Requirements

## Requirements Review

2026-12-14: not ready. All seven findings since fixed, the last when Ilya resolved D1; the reshape that followed was not re-reviewed. Ilya chose to go to design without a second round.

### Req-1: D1 is open and blocking [fixed]

Treemap or folder list decides most of the page, and only Ilya can choose.

Fixed: Ilya resolved D1 on 2026-12-14, choosing three panes with a treemap, which reshaped the requirements and added D4 and D5, both since resolved.

### Req-2: The panel-reducer scenario cites a CRAP finding that is cyclomatic [fixed]

health.json gives reduce exceeded cyclomatic with crap null. In scope, the one CRAP finding is entry-markdown-render.ts line 35 at CRAP 30.

Fixed: the scenario uses entry-markdown-render.ts.

### Req-3: Complexity and coverage was defined two ways [fixed]

The requirements said every health finding over threshold, the assumption said over CRAP 30, and fallow flags at 30, not over it.

Fixed: the category holds every health finding with the limit it reached, at or above.

### Req-4: The viz-label assumption was wrong [fixed]

viz.html labels by crap_max: no test coverage at 30, low at 10. crap_max is already in health.json.

Fixed: the page uses the same rule, and the assumption now says the viz likely scores from estimated coverage.

### Req-5: No Out of Scope for likely pull-ins [fixed]

Churn, architecture, the other dead-code kinds, a treemap, history and failing verify were all plausible additions.

Fixed: an Out of Scope section names them.

### Req-6: Failed coverage was not covered [fixed]

Failing tests fail coverage, which skips fallow health; neither the sidebar nor the tree said what happens.

Fixed: In Scope says both say coverage did not run and the tree comes from the scope's file list; a check covers it.

### Req-7: In Scope cited open decisions as settled [fixed]

Fixed: both now read as the decision's recommendation.
