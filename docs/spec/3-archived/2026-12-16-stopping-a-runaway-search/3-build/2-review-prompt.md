---
created: 2026-12-16
updated: 2026-12-16
---

# Build Review Prompt

The block that starts the build's review. In CI it runs in a subagent rather than a new session.

```text
Review the build of the spec in docs/spec/3-archived/2026-12-16-stopping-a-runaway-search. You did not write this code: read it cold, against the spec.

Load the sdd skill and run its Review Build workflow. The build reviewer the skill resolves owns the checks; Review Build owns verifying, fixing and recording what they find.

You may write the Build Review section of 3-build/1-review.md, 3-build/3-test-coverage.md, the Build row and file links in index.md, and the code fixes for findings you judge real. You may also write a parked finding's decision in the build spec's decisions file. Leave the Handoff to Review section as the builder wrote it, and every other file as you found it.
```
