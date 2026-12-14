---
created: 2026-12-14
updated: 2026-12-14
---

# Unit Tests: ToolDispatcher's New Parts

Test files as [2-new-turn-classes.md](2-new-turn-classes.md) says.

## ToolCallGate

### findCallRefusal

```text
if name not in TOOL_SCHEMAS: publish refusedByUnnamedTool; return refused(no tool named "...")
reason = RequiredArgumentsChecker(offered names).findRefusalReason(call)
if reason: publish refused(call.name, reason); return refused(reason)
return null
```

```text
the call names a tool the catalogue defines, with every argument
  lets it run
the call names no defined tool
  refuses, listing the tools this turn offers
  quotes only the first 40 characters of a long name
a required argument is missing
  refuses, naming the call
```

### findSkillsRefusal

```text
if not (call guarded and repo.definesSkills()): return null
refusal = SkillDeclarationChecker(repo.skills(), repo.skillNamesRead()).check(declared).refusalOrNull()
return refusal ? publish and refused(refusal) : null
```

```text
the vault defines no skills
  lets a guarded call run
the call declares a skill this session has not read
  refuses and publishes the refusal
```

## AnswerFromSearchTool

### answer

```text
search off -> refused(SEARCH_OFF); sources not a string list -> refused(MALFORMED)
shown = paths returned this session plus the session's target
unknown = sources not in shown -> refused(unknown sources)
publish the answer with sources as returned; return answered(text)
```

```text
search is off
  refuses without publishing
sources is not a list of strings
  refuses, naming the shape
a source no tool returned
  refuses, naming the source
every source was returned, or is the open note
  publishes the answer with each source spelled as returned
```

## SkillLoadTool

### load

```text
skill = repo.getSkillNamed(name); none -> "no skill named"
already loaded -> "you already loaded"
body = skillRepository.readBody(skill); null -> "could not be read"
repo.recordSkillLoaded; publisher.publishSkillLoaded; return body
```

```text
no skill has the name
  answers that none exists
the skill was loaded earlier this session
  answers without reading the body again
the body cannot be read
  answers that it could not be read, publishing nothing
the skill reads
  returns its body and publishes its name
```

## TargetNoteMover

### moveTo

```text
target = markdown(path) ? path : null
session.bindTo(target); publisher.publishTurnRetargeted(target)
note = resolver.resolveOrNothing(path)
null -> repo.cannotWriteTo(path); false
else repo.retargetTo(note); true
```

```text
the path is a markdown note that resolves
  binds the session and the turn to it
the path is a markdown note that will not resolve
  binds the session, marks the path unwritable and answers false
the path is not markdown
  unbinds the session
```

### followCommand

```text
publish commandRan(description)
moved = opened path null ? true : moveTo(path)
rebinds ? of(descriptionForModel(moved)) : refused(descriptionForModel(moved))
```

```text
the command opened nothing
  moves nothing
```

## AskUserTool

### ask

```text
publish asked(question); answer = userQuestionService.answerTo(request)
'' -> of(NO_ANSWER_RESULT); else of("the user answered: ...")
```

```text
the user answers
  returns the answer as the tool result
the user gives no answer
  tells the model to stop and say what it waited on
```
