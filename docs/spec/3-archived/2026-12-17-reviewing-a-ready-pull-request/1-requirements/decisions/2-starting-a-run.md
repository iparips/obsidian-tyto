---
created: 2026-12-17
updated: 2026-12-17
---

# Decisions: What Starts A Review Or A Fix

## D3: Is a pull request reviewed again after later pushes? [resolved 2026-12-17]

### Decision

Option 1. Ilya took the recommendation.

### Problem

A pull request keeps changing after it is marked ready, most often because Claude pushes the fixes Ilya asked for.

Scenario: the review leaves four comments. Claude pushes a fix for two of them, and the fix adds a badly named method.

### Option 1: Once, When It Becomes Ready

The new method gets no comment. To have it reviewed, Ilya turns the pull request back to a draft and marks it ready again.

Pros

- One paid review for each time the pull request is marked ready.
- The comments Ilya is working through do not grow while fixes land.

Cons

- Code pushed after the review is not checked unless Ilya asks.

### Option 2: After Every Push

The new method gets a comment a few minutes after the push.

Pros

- Nothing reaches a merge without a review.

Cons

- A paid review for each push, small fixes included.
- The two comments Ilya chose to leave can come back, reworded, on every push.

### Recommendation

Option 1: it matches "once the PR is ready", and a fix run already passes the gate.

## D2: Does replying @claude under a review comment start the fix? [resolved 2026-12-17]

### Decision

Option 1, with both ways supported. Ilya: "I could either reply to a comment, or add a single comment telling claude to fix a number of the issues."

### Problem

Pull request 16 was fixed by a comment in its main conversation: "@claude ... address judge comments". A reply typed under a comment on a line of code is a different GitHub event, and the Build issue workflow does not listen for it. Today such a reply does nothing, with no message saying so.

Scenario: the review leaves four comments on a pull request Claude opened. Ilya wants two of them fixed.

### Option 1: Replying Under The Comment Starts The Fix

Ilya replies "@claude fix this" under each of the two. Claude fixes that one and answers in the same thread. The main conversation still works, for asking about several at once.

Pros

- The request sits beside the code and the finding, so there is nothing to describe.
- Each thread ends with what was done about it.

Cons

- Two replies start two runs, one after the other, each with its own install and gate.
- One more event can start the agent, so ADR 1's list of what starts a run changes.

### Option 2: Only The Main Conversation Starts The Fix

Ilya writes one comment in the main conversation: "@claude fix the comments on pattern-repeat.ts and note-grep.ts". One run fixes both.

Pros

- The workflow's trigger stays as it is.
- One run covers several fixes.

Cons

- Ilya has to describe which comments to fix.
- A reply under a comment still does nothing, which is the first thing most people would try.

### Recommendation

Option 1: replying where the comment is makes choosing between findings easy, and that choice is the point of the feature.
