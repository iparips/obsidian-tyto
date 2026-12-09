---
created: 2026-12-09
updated: 2026-12-09
---

# Refusing A Missing Argument: Interfaces

The reason text RequiredArgumentsChecker (Engine, new) returns, and every signature the change adds. Placement and sequence are in [5-design-refusing-a-missing-argument.md](5-design-refusing-a-missing-argument.md).

## The Reason Text

The reason names the tool, then each problem in the schema's required order, joined with "; ":

```text
grep_notes was not run: pattern is missing. Send it again with every required argument.
choose_note was not run: paths is missing; purpose must be a string, not a number. Send it again with every required argument.
```

- Missing means absent or null. JSON null for a required string carries no value either.
- A wrong type names the schema's type and the sent one: a string, a number, a boolean, a list, an object.
- A property whose type is array, or a type other than string, number and boolean, is checked for presence only.
- The reason carries no argument values, so an identical retry produces identical text and the counter ends the turn on the second.

## New Interfaces

src/engine/argument-checking/required-arguments-checker.ts, the check itself. It takes data, so its test needs no fake.

```typescript
import { ToolCall } from '../../model/providers/types'

export class RequiredArgumentsChecker {
  constructor(private readonly offeredToolNames: readonly string[]) {}

  // Null when the call may run: its tool is not offered, or every required argument is present and typed.
  findRefusalReason(call: ToolCall): string | null
}
```

src/engine/tool-dispatcher.ts, one private method added to the existing class. It builds the checker from offeredToolNames(), publishes ProgressLine.refused(call.name, reason) and returns ToolCallOutcome.refused(reason).

```typescript
private refuseWhenRequiredArgumentIsMissingOrMistyped(call: ToolCall): ToolCallOutcome | null
```

MistralMapper.parseArgs keeps its private signature. Its body returns {} when JSON.parse throws or yields anything but a non-null, non-list object. No type crosses a package boundary, so the model package's interface is unchanged.
