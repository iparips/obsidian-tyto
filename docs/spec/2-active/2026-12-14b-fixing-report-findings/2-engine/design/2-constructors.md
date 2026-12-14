---
created: 2026-12-14
updated: 2026-12-14
---

# The Long Constructors

The skill's two tests decide each class: a parameter only one method uses leaves with that method, and a value bundles only parameters that travel together. Where neither applies, the parameters are each a separate collaborator, and E3 proposes a suppression rather than a router that forwards or a bag that groups.

Verified on 2026-12-14: TurnRunnerFactory's constructor takes 15 parameters, anEngine passes all 15 (src/testUtils/builders.ts:118-136), and src/wiring/engine-factory.ts:119 is the only production `new TurnRunnerFactory`.

## Summary

| Class                  | Today | New | What moved out, and where                                                        |
| ---------------------- | ----- | --- | -------------------------------------------------------------------------------- |
| TurnProgressPublisher  | 10    | 0   | Becomes an interface; SilentTurnProgressPublisher is the no-op (E1)              |
| TurnRunnerFactory      | 15    | 14  | provider and nowMsFn into ModelCaller; opening a turn into TurnOpener            |
| ModelService           | 9     | 5   | Request assembly into ModelRequestFactory; the timed call into ModelCaller       |
| ToolDispatcher         | 11    | 12  | Four concepts out, injected (E9); file 253 to ~115                               |
| ToolDispatcherFactory  | new   | 7   | Builds the dispatcher and its parts each turn (E9)                               |
| ConversationTurnRunner | 8     | 8   | Nothing: seven collaborators and one allowance (E3)                              |
| CurrentTurnRepository  | 8     | 6   | The counter built inside; note and instructions as one resolution                |
| HarnessToolsService    | 8     | 8   | Nothing (E3)                                                                     |
| SearchToolsService     | 5     | 5   | Nothing (E3); its static `reported` becomes the instance method recordFoundPaths |

## TurnProgressPublisher: An Interface

The ten positional callbacks become ten named methods, each starting publish: publishModelAnswer, publishSessionRetargeted, publishInstructionsResolved, publishSkillLoaded, publishTurnRetargeted, publishRunningLow, publishProgressLine, publishSpend, publishModelCallStarted, publishModelCallEnded. SessionProgress implements them; SilentTurnProgressPublisher implements each as a no-op.

Why it reads better: change and find. A test names the event it listens to through aProgressPublisher({ publishSpend }) rather than writing seven no-ops to reach slot eight; 17 such call sites in engine tests shrink. SessionProgress's handlers become methods with names, where today a reader matches ten lambdas to ten slots. The Fn suffix goes, since a method is not a value.

It is an interface rather than a class because it has two production implementations and test fakes, which the TypeScript reference names as the case for one.

## TurnRunnerFactory: Two Parts Leave

- ModelCaller takes modelProvider and nowMsFn, which only buildTurn used, to hand to ModelService. ModelCaller is session-scoped, so wiring builds it once and the factory holds it. Net: one parameter fewer.
- TurnOpener takes what build does before the loop exists: resolve the target, refuse a path no editor can show, list skills, read the daily-note format, and build CurrentTurnRepository. It owns the two session-scoped repositories the factory holds today, pathsReturnedByVault and skillsRead. The factory builds it in its constructor from parameters it already has, since the dispatcher still needs targetNoteResolver and skillRepository.

Why it reads better: test and find. The refusal of a canvas path and the search-off skip of the daily-note read are reachable today only by running a whole EditEngine; TurnOpener's tests reach each directly. A reader looking for "what does a turn open on" opens one 50-line file.

The two askers builders are renamed buildNoteChoiceFn and buildUserQuestionFn, and lose their defaults (E7). The remaining 14 are each a session-scoped part some turn-scoped class is built from, which is the factory's job; E3 proposes the suppression.

## ModelService: Request And Call Leave

- ModelRequestFactory, turn-scoped, holds currentTurnRepository, harnessToolsService and targetNoteWriter. It builds the ModelRequest and the tool schemas the request is sent with. targetNoteWriter was used by one method, targetNoteDetails, and leaves with it.
- ModelCaller, session-scoped, holds modelProvider, turnProgressPublisher, transcriptRepository and nowMsFn. It makes one provider call: publish the start, time the stream with a ReplyStopwatch, record the call ended, publish the end.

Why it reads better: find and change. ReplyStopwatch's comment already names the call's timing as a concept ModelService holds; ModelCaller is that concept. A change to how a call is timed or announced touches one 40-line class rather than the middle of ask.

ModelService keeps sessionRepository, turnCancellationController, modelRequestFactory, modelCaller and transcriptRepository: five sources, each read by ask (E3).

## ToolDispatcher: Four Concepts Leave

| New class            | Takes from the dispatcher                                                                                 | Params |
| -------------------- | --------------------------------------------------------------------------------------------------------- | ------ |
| ToolCallGate         | refuseWhenNameIsNotOffered, refuseWhenRequiredArgument..., refuseWhenDeclaredSkills..., and their helpers | 3      |
| AnswerFromSearchTool | answerFromSearch, getPathsTheModelWasShown, publishModelAnswer, four result constants                     | 4      |
| SkillLoadTool        | loadSkill; skillRepository leaves with it                                                                 | 3      |
| TargetNoteMover      | moveSessionTargetNoteTo, moveTargetNote; targetNoteResolver leaves with them                              | 4      |

Why it reads better: find and test. The three refuseWhen methods share a prefix, which the skill names as a class not yet written; ToolCallGate says in one place why a call never ran. answer_from_search and load_skill are tools in every sense the tools folder's placement test uses, but live in the dispatcher. TargetNoteMover holds the retargeting rule (follow even an unresolvable note; a non-markdown file binds none), which open_note and run_command both reach. Each gets direct tests.

The dispatcher keeps routing: execute, recordEdit, the harness result switch, askUser, chooseNote, openModelChosenNote, refuseUnchosen and runObsidianCommand. It takes the four injected (E9), with NoteEditTool, the harness, the publisher, the turn's repository, cancellation and askers, and the note opener: 12, under E3. sessionRepository, targetNoteResolver and skillRepository leave with the parts that read them.

ToolDispatcherFactory, new in turn/, is session-scoped and built in TurnRunnerFactory's constructor, as TurnOpener is. It holds the seven session parts the dispatcher and its parts need, and its build replaces TurnRunnerFactory.dispatcherFor. Why: change. The five turn-scoped constructions sit in one class whose only job is building them, rather than growing TurnRunnerFactory past 120 lines.

## CurrentTurnRepository: Two Small Bundles

- notesOpenedCounter is built inside, as notesChosenByUser, notesRead, pathsFoundBySearch and lookupsAnswered already are. The factory passes a new one every time.
- resolvedNote and instructions arrive as one OpenableResolution, TargetResolved or NoNoteBound, the value both came from.

Why: find. Every turn-only repository is declared the same way, and the note and its instructions are read off the one value that says which they are. Six remain (E3).

## ConversationTurnRunner, HarnessToolsService, SearchToolsService

No split passes the test. The runner's parameters each serve two or more of its methods. HarnessToolsService routes eight tools; nesting a second router behind the search gate would forward without a concept. SearchToolsService's five are three readers and two live inputs; splitting grep out moves the routing burden to HarnessToolsService. Its static `reported`, five parameters, becomes the private instance method recordFoundPaths, which glob shares, and the existing static reportOf keeps building the text (see 4-tools-and-binding-files.md).
