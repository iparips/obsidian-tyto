---
created: 2026-12-17
updated: 2026-12-17
---

# Decisions: What Reviews, And Against Which Rules

## D4: Which guidelines does the review check? [open]

### Problem

The judge reads only the code-generation skill: naming, class design, packages and comments. It does not read the code-unit-tests skill, or Tyto's own rules in CONTRIBUTING.md. A spec's build review reads all three.

Scenario: a pull request adds a method called contentOf, and a test that asserts the same branch twice.

### Option 1: The Code-Generation Skill Alone

The review comments on contentOf, and says nothing about the test.

Pros

- The same rules as the judge, so fewer comments to go through.

Cons

- Test problems are never raised on a pull request.

### Option 2: Both Skills And CONTRIBUTING.md

The review comments on both.

Pros

- Matches what a build review checks, so a pull request and a local build meet one standard.

Cons

- More rules mean more comments, and more of them wrong.

### Recommendation

Option 2: the pull request review stands in for the build review on code that never had one.

## D5: Does the report job stop running the judge on pull requests? [open]

### Problem

The report job in build.yml runs the judge on every push to a pull request that is not a draft. With the new review, two Claude passes would check the same change against much the same rules.

Scenario: a pull request is marked ready with one badly named method in it.

### Option 1: Stop It On Pull Requests

Ilya sees one finding, as a comment on the method. The report job still shows coverage, fallow and ESLint results. The judge still runs in `bun run report:branch`, which the Build issue agent runs before it marks a pull request ready.

Pros

- One place to look for guideline findings, and one model bill for each ready pull request.

Cons

- If the review runs only once, no model looks at a push made after it.

### Option 2: Keep Both

Ilya sees the comment, and the same finding again, worded differently, on the run's summary page.

Pros

- A second opinion, and a look at every later push.

Cons

- The second opinion lands where nobody reads it, and costs a model call for each changed file on every push.

### Recommendation

Option 1: findings nobody reads are not worth paying for.

## D1: What reviews the pull request? [resolved 2026-12-17]

### Decision

Option 1. Ilya: marking a pull request ready "will kick off claude github app to do a review of changes against the guidelines. It will comment on issues it sees."

### Problem

Two things could write the comments: the Claude GitHub app, or the judge that already runs in the report job.

Scenario: the Build issue agent ran the judge before marking its pull request ready. It fixed four findings and rejected one as wrong, recording why in the spec's build review file.

### Option 1: The Claude GitHub App Reviews The Change

It reads the whole change and the build review file, sees the fifth finding was rejected, and leaves it out.

Pros

- It sees how the changed files fit together, and can propose a fix.
- The action it runs on already posts comments on lines.

Cons

- It can disagree with the judge, which applies the same skill file by file.

### Option 2: The Report Job Posts The Judge's Findings

The judge runs again and knows nothing of the earlier run, so the finding the agent rejected comes back as a comment.

Pros

- The comments match what `bun run report:branch` shows locally.

Cons

- Posting comments, and not posting them twice, is new code to write and keep.
- It mostly repeats findings the agent has already dealt with.

### Recommendation

Option 1.
