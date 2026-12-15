---
created: 2026-12-15
updated: 2026-12-15
---

# Working Tree, Ranking And Assumptions: Judging A Branch Against The Skill

## Decisions

### D5: Do uncommitted changes count in the change set? [resolved 2026-12-15]

Yes, to the working tree. The user: run locally, the report includes uncommitted work. In CI the working tree is the checkout, so the two agree.

The change set is diffed from the merge base of HEAD and the base revision.

Scenario: the developer runs the report before committing their last edit.

- To the working tree: the edit is judged, as the developer expects before pushing.
- To HEAD: only committed work is judged, matching what a pull request would show.

| Option              | Cost                                                                   |
| ------------------- | ---------------------------------------------------------------------- |
| To the working tree | Coverage and fallow also read the working tree, so it agrees with them |
| To HEAD             | An uncommitted file is analysed by the tools but not judged            |

Recommend the working tree, since the tools already read it.

### D6: Do judged findings move the priority ranking? [resolved 2026-12-15]

Listed only, unscored, in a Coding Guidelines Compliance list under the ranking. The user took the recommendation. Weighting comes once the hand-labelled check has passed on a few branches.

priorities.md ranks files by what their findings cost. A judged finding is advisory and can be wrong.

Scenario: a changed file has no tool findings but three judged ones.

- Ranked: it appears in priorities.md with a score, among files with real lint warnings.
- Listed only: it appears in a Coding Guidelines Compliance list under the ranking, unscored, until the judge has earned trust.

| Option      | Cost                                                           |
| ----------- | -------------------------------------------------------------- |
| Ranked      | A wrong judgement pushes a file up the list                    |
| Listed only | Judged findings sit apart from the ranking a reader works down |

Recommend listed only, for now. Weighting comes once the hand-labelled check has passed on a few branches.

## Assumptions

- A pull request from a fork gets no repo secrets, so the judge cannot sign in. Tyto has no outside contributors today; if one arrives, the job runs the judge only when the secret is present, and reports it as off otherwise.
- CI's agent-config checkout is main at the time of the run, so a skill edit changes the rubric under an open pull request. The rubric hash in the report shows it; if that proves confusing, the job pins a commit.
- The skill's rules hold for test files too, at the test limits. If the judge's findings on tests are mostly noise, it judges source files only, which is a filter rather than a redesign.

The design settled three earlier assumptions: the isolation flags (D8), JSON output held to a schema, and the cap on a large change set (D11).
