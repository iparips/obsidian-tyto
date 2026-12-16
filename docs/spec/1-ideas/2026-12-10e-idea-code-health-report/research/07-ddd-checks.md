---
created: 2026-12-10
updated: 2026-12-10
---

# DDD Block Checks

About half the code-generation skill's block and naming rules can be flagged mechanically, mostly as heuristics. No tool knows the five blocks, so each check reads a block from a class's name and folder, then tests what that block forbids.

## Reading a class's block

The skill's naming rules make the block readable from the name, which is what makes checks possible:

- Repository: name ends Repository, or a shape name such as Controller or Counter.
- Factory: name ends Factory, or the file sits under src/wiring.
- Outcome: a union type, or a class in one, named ending Outcome or Resolution.
- Service: an agent noun, a name ending -er or -or, such as NoteEditor or SkillDeclarationChecker.
- Value object: anything else. A plain noun promises immutability, so every other class is held to it.

A class that is none of these, such as a plain noun with mutable fields, is the flag the skill describes as a block never picked.

## Checks a tool can run

| Rule in the skill                                       | Check                                                                       | Tool                                                                  |
| ------------------------------------------------------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Value object is immutable                               | a value-object class with a field not marked readonly                       | custom ESLint rule; typescript-eslint prefer-readonly is private-only |
| A service holds no state                                | a service class with a mutable field                                        | the same custom rule                                                  |
| Only a factory takes a repository or a service          | a constructor parameter typed as a repository or service, outside a factory | custom typed ESLint rule, or a ts-morph script                        |
| Cross-package construction only in src/wiring           | new on a class imported from another package, outside src/wiring            | fallow rule pack banned-call, or a custom ESLint rule                 |
| Repositories never in a models folder                   | a file under models/ whose name ends Repository                             | ArchUnitTS naming rule, or eslint-plugin-check-file                   |
| No method mutates a parameter                           | assignment to a parameter or its properties                                 | ESLint no-param-reassign with props, or functional immutable-data     |
| One word per concept: Outcome, not Result or Verdict    | a type or class named ending Result or Verdict                              | typescript-eslint naming-convention                                   |
| Fn suffix on anything holding a function                | a parameter or property of function type without Fn, on- props excepted     | typescript-eslint naming-convention with types function (typed)       |
| Method names start with a verb                          | first word of a method name not in a verb list                              | custom ESLint rule; heuristic, a list to tune                         |
| One class per file, named for the file                  | more than one class, or class name differing from the file name             | ESLint max-classes-per-file, plus a custom rule for the name          |
| Prefer map and forEach over loops                       | for, while and do statements                                                | ESLint no-restricted-syntax, or functional no-loop-statements         |
| A constructor parameter is used by more than one method | lack of cohesion across a class's methods                                   | ArchUnitTS LCOM metrics, as a proxy                                   |
| Comments: two lines at most                             | a comment run longer than two lines, doc comments aside                     | custom ESLint rule                                                    |
| A caller sits above its callees                         | a function defined above the function that calls it                         | custom ESLint rule, file-local calls only                             |

## Rules left to review

These need judgement no check can supply: one level of abstraction per function, the right block for the rule, a method named for every effect, a nullable that should be a union, pass-through layers, data passed rather than collaborators where the type does not show it, and whether a comment survives the deletion test. [10-model-judge.md](10-model-judge.md) proposes a model judge for them.

## Where the checks live

- ESLint, in its own config for the report. Each finding carries a file, line and rule, the editor can show it, and ESLint's JSON formatter writes the report. ESLint 9's flat config can declare a plugin inline, so custom rules need no package.
- ArchUnitTS, MIT, 2.5.5 updated 2026-11-13. Architecture rules written as Vitest tests: folder dependencies, cycles, naming by folder, LCOM cohesion, coupling and distance from the main sequence. It can export metrics and the dependency graph as HTML, a feature its README marks beta.
- ts-morph, MIT, 28.0.0. The TypeScript compiler API with a friendlier surface, for a check too awkward as a lint rule, such as reading constructor parameter types across files.

## Already enforced

eslint.config.mjs already forces imports through a package's index, a models file or the views index. It does not police where a class is constructed, so the wiring rule in the repo's CLAUDE.md is enforced by review alone today.
