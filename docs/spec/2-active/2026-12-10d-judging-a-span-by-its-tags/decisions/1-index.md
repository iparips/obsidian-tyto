---
created: 2026-12-10
updated: 2026-12-10
---

# Judging A Span By Its Tags: Decisions

Every decision this spec raised, and the assumptions it proceeds on.

- [2-resolved.md](2-resolved.md) - D1 to D8, all resolved by the user
- [3-design.md](3-design.md) - no open design decision, and the assumptions the design proceeds on

## Requirements Assumptions

- One read_note call reading up to 30 notes fits the default budget of 20 calls with room for the setup step, both greps and the answer. If a turn at the threshold still runs out, the threshold drops or the default budget rises.
- The span grep's hit cap is also 30. A span with more matches returns 30 and says more exist, so past the threshold the summary covers the 30 shown. If that misses too much, the cap rises for this kind of grep.
- The third-person answer came from the model having no rule, not from the vault instructions or a skill. If a rule does not change it, the cause is elsewhere and D4 is the wrong fix.
- Neither vault puts a reflection tag in note properties rather than in the body. The prompt already tells the model to add a tag without its # so a property matches, but the tag-alone grep in the run sent #reflection. If a vault keeps the tag in properties, the tag-alone rule gains the same instruction.
