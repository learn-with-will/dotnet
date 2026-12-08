---
slug: test-doubles-and-coverage
title: "Test doubles, fakes and coverage"
topic: testing
kind: task
summary: "Isolate unit tests from clocks and notifications using lightweight fakes and mocks, and collect code coverage with dotnet test."
goal: "Replace external dependencies in unit tests with hand-written fakes or mocking libraries and generate coverage reports."
requires: [xunit-testing]
aliases: [test-doubles-and-mocking, dotnet-test-cli-and-coverage]
api: ["Fake", "dotnet test", "XPlat Code Coverage"]
tags: [testing, fakes, mocking, coverage]
related: [xunit-testing, project-cafe-order-manager]
---
## Why you need it

> **Key idea:** Replace slow or unpredictable dependencies (printers, HTTP APIs, real clocks) with **test doubles** so unit tests stay fast and deterministic.

If Corner Café's `OrderManager` sends real emails or reads `DateTime.Now`, tests become slow and flaky at different times of day. Passing an interface (`IOrderNotifier`) and `TimeProvider` lets tests swap in simple in-memory implementations.

## Fakes, stubs, and mocks

> **Test double:** any substitute object passed into code under test in place of a real external dependency.

| Double Kind | How it works | When to reach for it |
|---|---|---|
| **Stub** | Returns canned answers (`FakeClock`) | Supplying fixed time or config |
| **Fake** | Working in-memory implementation (`FakeNotifier`) | Recording sent messages or in-memory lists |
| **Mock** | Library-generated double (`NSubstitute`, `Moq`) | Verifying calls on large interfaces without boilerplate |

For small 1–2 method interfaces, a plain C# **fake class** is faster, zero-dependency, and easier to read than configuring a mocking framework:

```csharp
// FakeDoubles.cs
public interface IOrderNotifier { void Notify(string message); }

public sealed class FakeNotifier : IOrderNotifier
{
    public List<string> Messages { get; } = [];
    public void Notify(string message) => Messages.Add(message);
}

public sealed class FakeClock(int utcHour) : TimeProvider
{
    public override DateTimeOffset GetUtcNow()
        => new(2026, 12, 8, utcHour, 0, 0, TimeSpan.Zero);
}
```

## Running tests and collecting coverage

The `dotnet new xunit` template includes `coverlet.collector`, so one CLI flag gathers branch and line coverage:

```bash
dotnet test --collect:"XPlat Code Coverage"
```

```text
Passed!  - Failed: 0, Passed: 3, Skipped: 0, Total: 3
Attachments:
  ...\TestResults\...\coverage.cobertura.xml
```

> **You might think:** Reaching 100% code coverage guarantees your code has zero bugs.
>
> **Actually:** Coverage tells you which lines ran during tests, not whether your assertions checked edge cases, rounding, or null inputs. Aim for high coverage on business rules paired with meaningful assertions.

## Try it

**Step 1.** In `Cafe.Tests`, copy `FakeDoubles.cs` and write a `[Fact]` verifying that calling `notifier.Notify("Ready")` adds `"Ready"` to `notifier.Messages`.

**Step 2.** Run `dotnet test --collect:"XPlat Code Coverage"` and verify a `coverage.cobertura.xml` report is generated under `TestResults/`.

## Common mistakes

- **Mocking concrete classes without interfaces or `virtual` members.** Mocking libraries like `NSubstitute` and `Moq` work cleanly on interfaces (`IOrderNotifier`), not sealed concrete classes.
- **Writing brittle mocks that assert internal call order instead of observable outcomes.** Assert returned totals and recorded messages rather than private implementation details.
- **Chasing 100% coverage on boilerplate `Program.cs` wiring.** Focus unit tests on business logic and integration tests on wiring.

## Recap

- Test doubles (`Stub`, `Fake`, `Mock`) isolate unit tests from clocks, files, and external APIs.
- Prefer clean hand-written fakes (`FakeNotifier`, `FakeClock`) for small interfaces; use `NSubstitute` or `Moq` when mocking larger contracts.
- Run `dotnet test --collect:"XPlat Code Coverage"` to generate Cobertura coverage reports.
- Treat coverage as a guide to untested branches, never as proof of correctness alone.

**You now know how to isolate dependencies and measure coverage.** Next, lesson 14.3 closes Track 2 with the Corner Café order manager multi-project test suite.
