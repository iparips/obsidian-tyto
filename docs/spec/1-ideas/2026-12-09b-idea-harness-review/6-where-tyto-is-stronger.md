# Where Tyto Is Stronger

- The budget counts tool calls, discounts batching, and is shown to the model on every request: IterationCounter (Engine) and BudgetMessage (Model). The others cap round-trips or nothing, and none tells the model what is left.
- Refusals name the way out, and the same refusal twice ends the turn: RepeatedRefusalCounter (Engine). Cline counts consecutive mistakes without reading them.
- A repeated lookup is refused, and the record clears on an edit: LookupsAnsweredRepository (Engine). Cline's detector only sees identical calls back to back.
- Skills are enforced, not advertised. Vault tools refuse until the model declares which skills apply and has loaded them: SkillDeclarationChecker (Engine). Every other harness trusts the model to load one.
- The AGENTS.md chain is capped with the nearest files kept, and fenced as quoted content that grants no tool: AgentsMdChainFactory (Agents) and VaultInstructions (Model). Pi and OpenCode have neither.
- What goes stale is sent last and re-read each step: the note, the date, the budget. That keeps the prefix stable too, which Vault Operator had to add as an explicit rule.
- Adding and replacing are different tools. Every other harness has only replace, so "add" depends on the model re-quoting what it must not change.
- write_note needs a read of the same note this turn and a confirm. Vault Operator's own code records a zeroed file from a whole-file write.
- resolve_date refuses a duration or a span and says what to send instead: RelativeDateResolver (Model). No other harness resolves dates at all; Vault Operator takes a day offset the model must compute.
- The eval suite builds the shipped engine through the real wiring, asserts the result and not the route, carries a rationale per case, and drops provider failures from the denominator. Aider and Cline measure more, but neither explains why a case is fair.
- Answers cite their sources and never land in a note, with one correction when the model replies in plain text: answer_from_search and SearchAnswerVerdict (Engine).
