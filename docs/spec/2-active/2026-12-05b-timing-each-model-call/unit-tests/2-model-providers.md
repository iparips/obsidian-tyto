---
created: 2026-12-05
updated: 2026-12-05
---

# Unit Tests: Model Providers

Tests sit in src/model/providers/tests.

## MistralMapper

### toTokenUsage

In mistral-mapper.test.ts.

```text
if usage is absent, or either count is not a number: return null
return new TokenUsage(usage.prompt_tokens, usage.completion_tokens)
```

```text
usage carries prompt and completion tokens
  returns both counts
usage carries total_tokens as well
  ignores the total
usage is absent
  returns null
usage omits completion_tokens
  returns null rather than a zero
```

## MistralProvider

### complete

In mistral-provider.test.ts, beside the existing fetch stub.

```text
read choices[0].message into a ChatTurn, as today
return it withUsage(MistralMapper.toTokenUsage(data.usage))
```

```text
the response carries usage
  a tool-call reply carries the prompt and completion tokens
  a text reply carries the prompt and completion tokens
the response carries no usage
  returns the reply with null usage
the API responds non-2xx
  returns the chat failure as today
```

## ChatTurn

### withUsage

In chat-turn.test.ts.

```text
return a ChatTurn of the same kind, calls and content, carrying usage
```

```text
a tool-call turn given usage
  keeps its calls and content
  carries the usage
a turn built by either factory
  has null usage
```
