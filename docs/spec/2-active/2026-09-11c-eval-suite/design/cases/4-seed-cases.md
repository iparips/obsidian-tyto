---
created: 2026-12-05
updated: 2026-12-05
---

# Design: The Seed Cases

The eight cases the suite starts with, written in the format of [2-case-format.md](2-case-format.md) against the vault in [3-sample-vault.md](3-sample-vault.md). Each group below is a folder under evals/cases, and the report groups its results the same way. Every case pins Thursday 2026-11-19, so "this week" is Week-47 and "last week" is Week-46.

## Questions About My Notes

Folder questions-about-my-notes. Each answers without editing, and each asks about last week, so each asserts resolve_date before the first search and sources in Week-46. The vault holds a decoy in another week for every fact, so a search that ignores the date finds the wrong one.

| Case                 | Utterance                                                                | Then                                                                     | Needs from the vault                                                                    |
| -------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| reflections-summary  | Summarise my reflections for the last week                               | no_edit; answer judge: covers each day's reflection, states nothing else | a tagged Reflection section in each Week-46 note, others in Week-45                     |
| challenges-last-week | What did I find challenging last week                                    | no_edit; answer contains the challenge; judge: nothing from another week | one challenge in two Week-46 reflections, another in Week-45                            |
| mornington-walk      | Which walk did I do in Mornington last week                              | no_edit; answer contains the walk's name                                 | a Mornington walk in Week-46, a different one in Week-44                                |
| massage-therapist    | What was the name of massage therapist I liked from Fernhollow last week | no_edit; answer contains the therapist's name                            | a Fernhollow massage in Week-46 naming the liked therapist; one in Week-44 with another |

## Working With Lists

Folder working-with-lists. The session is bound to today's daily note, as it is when the user speaks from it, so each write lands in another note; that write's confirmation is answered from given.answers.choose_note with the list's path. Each asserts the lists skill is loaded before the first edit, and the item lands where the skill says.

| Case              | Utterance                                 | Then                                                                                             | Needs from the vault               |
| ----------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------ | ---------------------------------- |
| shopping-oat-milk | Add oat milk to my shopping list          | load_skill lists before edit; under Dairy in Shopping list, - [ ] oat milk; changed_only it      | Shopping list.md in aisle sections |
| plan-call-grandma | Add call grandma to my plan for this week | load_skill lists before edit; under To do in Week-47's Plan, - [ ] call grandma; changed_only it | a Plan note in every week folder   |

## Editing A Note

Folder editing-a-note. The session is bound to today's daily note, which is the note edited.

| Case                    | Utterance                                                                                                           | Then                                                                                                             | Needs from the vault                  |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| grandma-visit-checklist | Add a heading Grandma visit to my daily note with a checklist: bring milk, do the conditions report, unpack bedroom | under Grandma visit, each of the three as a checklist item; changed_only the target                              | today's note with Log and Reflection  |
| walk-reflection         | Add a Reflection to my daily note saying The walk in the Dandenongs was fabulous today                              | load_skill journal before edit; under Reflection, Dandenongs and #reflection; note judge: one Reflection heading | today's note with an empty Reflection |

The acceptance criterion's regression case is mornington-walk.

Every note these cases read is invented: the walks, the clinic, the therapists' names and the reflections.
