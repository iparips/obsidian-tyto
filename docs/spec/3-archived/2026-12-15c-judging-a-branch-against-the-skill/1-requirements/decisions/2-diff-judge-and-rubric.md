---
created: 2026-12-15
updated: 2026-12-15
---

# The Diff, The Judge And The Rubric: Judging A Branch Against The Skill

D numbers run on into the design's decisions.

## Decisions

### D1: Who runs the model, locally and in CI? [resolved 2026-12-15]

claude -p in both. The user: the branch run works locally and in CI, against origin/main for now. Locally it uses the signed-in CLI; CI installs Claude Code and signs in from a CLAUDE_CODE_OAUTH_TOKEN secret made with claude setup-token, with an ANTHROPIC_API_KEY secret as the fallback. The design confirms the token's lifetime and that claude -p reads it from the environment.

The judge needs a model. Tyto's code already calls Mistral; the developer also has a Claude Code subscription, which runs headless as claude -p. In CI, claude -p signs in from a repo secret: either a token from claude setup-token, billed to the subscription, or an Anthropic API key.

Scenario: a pull request changes six files, and the developer also runs the same report on their machine before pushing.

- claude -p in both: one runner and one prompt path. Locally it uses the signed-in CLI; in CI, the secret.
- Anthropic API in both: the report calls the API directly, with a key locally and a secret in CI. Each run costs about $0.30 to $0.50 on Opus.
- Mistral API in both: the key exists already, but the judgement is weaker on rules this subtle.

| Option        | Cost                                                                          |
| ------------- | ----------------------------------------------------------------------------- |
| claude -p     | Claude Code installed in the CI job; a run depends on the CLI's output format |
| Anthropic API | A key to manage locally and a bill per run                                    |
| Mistral API   | Findings the developer trusts less                                            |

Recommend claude -p in both, with the CI secret a setup-token token so runs stay on the subscription.

### D2: Does the diff option narrow every category, or only add the judge? [resolved 2026-12-15]

Every category narrows. The user: with the diff option, every check reports on the change set; without it, every check reports on the whole repo and the judge is left out. Tools that need the whole repo to find a breach, such as duplication and dead code, still analyse all of it, and only their findings narrow.

The option names a base revision. The judge needs the change set either way; the question is whether the tools' categories narrow to it too.

Scenario: a branch changes four files, and one of them has a clone of code elsewhere.

- Every category narrows: the page shows four files, each with its duplication, complexity and judged findings. The branch's whole story is on one page.
- Only the judge narrows: the page shows all of src, and Coding Guidelines Compliance is blank outside the four files. The reader hunts for the branch's files.

| Option                 | Cost                                                                      |
| ---------------------- | ------------------------------------------------------------------------- |
| Every category narrows | The tools still run over the whole repo; only the page and ranking narrow |
| Only the judge         | A page mostly blank in the one category the run was for                   |

Recommend every category narrows. The tools still analyse the whole repo, since duplication and dead code need it; only what is shown narrows.

### D3: Does the judge see each changed file whole, or only its hunks? [resolved 2026-12-15]

Whole file plus its diff. The user: the whole file gives the judge context, and the diff focuses its judgement on what the branch changed.

A hunk is a changed block of lines with a few lines of context, which is what git diff prints.

Scenario: a branch adds one method to a 100-line class.

- Whole file plus its diff: the judge sees the class's other methods, so it can say the new one belongs elsewhere, or that the edit reformatted the unchanged path.
- Hunks only: fewer tokens, but the judge cannot see the class the method joins, so splitting and block rules go unjudged.

| Option                   | Cost                                                  |
| ------------------------ | ----------------------------------------------------- |
| Whole file plus its diff | More tokens a file; a 120-line limit keeps it bounded |
| Hunks only               | Blind to the rules about a class's shape              |

Recommend whole file plus its diff.

### D4: Where does the run read the skill from? [resolved 2026-12-15]

An environment variable naming the skill folder. The user: CI checks out agent-config, which is public, and supplies the path through the variable; locally it names the developer's own checkout. Repo-specific guidance beside the skill is deferred.

The skill lives in the agent-config repo, outside Tyto, and is symlinked into ~/.claude/skills. A committed path into a home directory breaks the code-generation skill's rule that string literals reference nothing a contributor cloning the repo could not open.

Scenario: a contributor clones Tyto without agent-config.

- An environment variable naming the skill folder: the contributor's run without it reports the judge as failed, naming the variable. Nothing personal is committed. CI checks out agent-config, which is public, and sets the variable.
- A copy vendored into Tyto: the run works for anyone, but the copy drifts from the skill the coding agents load.
- The installed skill by name, through claude -p: no path at all, but the run cannot hash the rubric it used, and the result depends on which skills are installed.

| Option               | Cost                                                          |
| -------------------- | ------------------------------------------------------------- |
| Environment variable | One setup step, locally and in CI; a clear failure without it |
| Vendored copy        | A second copy of the rules to keep in step                    |
| Installed by name    | No rubric hash, so two reports cannot be compared             |

Recommend an environment variable.

### D7: Does this build before or after the report becomes a library? [resolved 2026-12-15]

After. The user took the recommendation: the diff option, the judge and the Coding Guidelines Compliance category are built as library features, with their settings in report.config.mjs.

2026-12-15b-code-health-report-library moves the report into a self-contained package, and rules out new categories until the move lands.

Scenario: both specs are ready to build.

- After: the judge, the diff option and the skill path are written once, as library features with their settings in report.config.mjs.
- Before: the judge lands in Tyto's scripts sooner, and the library move then carries one more category and step to lift into config.

| Option | Cost                                                               |
| ------ | ------------------------------------------------------------------ |
| After  | Waits on the library's design and build                            |
| Before | The library spec's "same page" check grows, and its move does more |

Recommend after.
