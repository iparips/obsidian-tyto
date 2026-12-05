---
created: 2026-12-05
updated: 2026-12-05
---

# Unit Tests: The Date Seam

## DateToolService

### today

```text
Today.of(this.nowFn())
```

```text
answers the day its clock gives
reads the clock on each call, so a turn past midnight sees the new day
```

## ModelService

### askModel

```text
request.today = harnessToolsService.today()
```

```text
the date message sent names the day the harness's clock gives
```

## PromptFactory

### build

```text
DateMessage.build(request.today)
```

```text
the date message names the request's day
a request built without a day names the system's today, as before
```

## EngineFactory

### build

```text
new DateToolService(this.nowFn)
```

```text
a factory given a clock resolves dates and builds the date message against it
a factory given none uses the system clock
```

In src/wiring/tests, over a FakeApp from src/testUtils/evals/run.
