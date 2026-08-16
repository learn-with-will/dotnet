---
id: lesson-23
slug: testing-with-xunit
title: "Testing with xUnit"
level: advanced
order: 23
duration: 22
tags:
  - testing
  - xunit
  - unit-tests
  - assertions
  - test-doubles
summary: "Proving your code works with automated tests: creating an xUnit test project, writing [Fact] and data-driven [Theory] tests, using assertions and the arrange-act-assert pattern, testing code with dependencies via fakes, and running tests with dotnet test."
---

# Learning Objectives

By the end of this lesson you will be able to:

- Create an **xUnit** test project and reference the code under test.
- Write **`[Fact]`** and data-driven **`[Theory]`** tests.
- Use **assertions** and structure tests with **arrange-act-assert**.
- Test code with dependencies using **fakes** (via interfaces).
- Run tests with **`dotnet test`**.

# Why It Matters

Automated tests catch bugs before your users do, document how code is meant to behave, and let you
refactor with confidence. **xUnit** is one of the most widely used .NET test frameworks. Combined with the
interfaces and DI you've learned, tests make your code provably correct — and keep it that way.

# Concept Explanation

### Why automated tests

A **unit test** is code that runs a small piece of your code and **asserts** the result. Run the whole
suite in seconds to know instantly if a change broke something. Tests also serve as living documentation
of expected behavior.

### Creating a test project

Tests live in a **separate project** that references the one under test:

```bash
dotnet new xunit -o Shop.Tests
cd Shop.Tests
dotnet add reference ../Shop/Shop.csproj
```

### `[Fact]` and assertions

A **`[Fact]`** is a single test — a method that arranges some state, acts, and asserts the outcome:

```csharp
using Xunit;

public class CalculatorTests
{
    [Fact]
    public void Add_TwoNumbers_ReturnsSum()
    {
        // Arrange
        var calc = new Calculator();
        // Act
        int result = calc.Add(2, 3);
        // Assert
        Assert.Equal(5, result);
    }
}
```

Common assertions: `Assert.Equal(expected, actual)`, `Assert.True/False`, `Assert.Null/NotNull`,
`Assert.Contains`, and `Assert.Throws<T>` for expected exceptions.

### Arrange-Act-Assert

Structure each test in three clear phases: **Arrange** (set up inputs), **Act** (call the code), **Assert**
(check the result). It keeps tests readable and focused on one behavior.

### Data-driven tests with `[Theory]`

A **`[Theory]`** runs the same test with multiple inputs via **`[InlineData]`**:

```csharp
[Theory]
[InlineData(2, 3, 5)]
[InlineData(-1, 1, 0)]
[InlineData(0, 0, 0)]
public void Add_ReturnsExpected(int a, int b, int expected)
{
    Assert.Equal(expected, new Calculator().Add(a, b));
}
```

One method, three test cases — less duplication, more coverage.

### Testing code with dependencies

When code depends on an interface (Lesson 10/20), pass a **fake** implementation in the test so you're
testing *your* logic, not a database or network:

```csharp
public interface IClock { DateTime Now { get; } }

public class Greeter(IClock clock)
{
    public string Greet() => clock.Now.Hour < 12 ? "Good morning" : "Good afternoon";
}

// In the test — a hand-written fake:
public class FixedClock(DateTime now) : IClock { public DateTime Now => now; }

[Fact]
public void Greet_MorningTime_SaysGoodMorning()
{
    var greeter = new Greeter(new FixedClock(new DateTime(2026, 1, 1, 9, 0, 0)));
    Assert.Equal("Good morning", greeter.Greet());
}
```

(Libraries like **Moq** or **NSubstitute** can generate fakes automatically, but hand-written fakes work
and add no dependencies.)

### Running tests

```bash
dotnet test
```

It builds and runs every test, reporting pass/fail counts and details for failures. .NET 10's SDK also
supports **Microsoft.Testing.Platform** with `dotnet test`; the classic runner works too.

# Key Terminology

- **Unit test** — an automated test of a small piece of code in isolation.
- **xUnit** — a popular .NET test framework.
- **`[Fact]`** — a single, parameterless test.
- **`[Theory]` + `[InlineData]`** — a data-driven test run with multiple inputs.
- **Assertion** — a check that fails the test if false (`Assert.Equal`, `Assert.Throws`, …).
- **Arrange-Act-Assert** — the three phases of a well-structured test.
- **Test double / fake** — a stand-in for a real dependency (via an interface).

# Options and Trade-offs

| Decision | Option A | Option B | How to choose |
| -------- | -------- | -------- | ------------- |
| One case vs many | **`[Fact]`** | **`[Theory]`** | `[Fact]` for a single scenario; `[Theory]` when the same logic has many input/expected pairs. |
| Fakes | **hand-written** | Moq/NSubstitute | Hand-written for simple cases (no dependency); a mocking library for many/complex fakes. |
| Scope | **unit** (isolated) | integration (real deps) | Unit tests for logic (fast, focused); integration tests for wiring/DB/HTTP (slower, broader). |

# Worked Example

Test a small piece of business logic, including an error case and multiple inputs:

```csharp
public class Cart
{
    private readonly List<decimal> _prices = [];
    public void Add(decimal price)
    {
        if (price < 0) throw new ArgumentException("Price cannot be negative");
        _prices.Add(price);
    }
    public decimal Total() => _prices.Sum();
}

public class CartTests
{
    [Fact]
    public void Total_EmptyCart_IsZero() =>
        Assert.Equal(0m, new Cart().Total());

    [Theory]
    [InlineData(new[] { 10.0, 5.0 }, 15.0)]
    [InlineData(new[] { 1.5, 2.5, 6.0 }, 10.0)]
    public void Total_SumsPrices(double[] prices, double expected)
    {
        var cart = new Cart();
        foreach (var p in prices) cart.Add((decimal)p);
        Assert.Equal((decimal)expected, cart.Total());
    }

    [Fact]
    public void Add_NegativePrice_Throws() =>
        Assert.Throws<ArgumentException>(() => new Cart().Add(-1m));
}
```

`[Fact]` covers the empty and error cases; `[Theory]` covers several totals with one method.
`Assert.Throws` verifies the validation. Run it all with `dotnet test`.

# Real World Analogy

Tests are the **smoke detectors** of your codebase. You install them once (write the tests), and they
quietly watch for trouble. When you change something and smoke appears (a regression), an alarm goes off
immediately — far better than discovering the fire (a production bug) after it spreads.

# Examples

## Example 1 — Basic: assert a return value

`Assert.Equal(5, calc.Add(2, 3));` fails loudly if `Add` ever stops returning the right sum — a safety net
around one behavior.

**Why this works:** the assertion pins the expected result; any deviation fails the test.

## Example 2 — Real-world: deterministic tests via fakes

Injecting a `FixedClock` makes a time-dependent greeting testable without waiting for a real time of day.

**Why this works:** depending on an interface lets the test control the dependency precisely.

## Example 3 — Pitfall: a test with no assertion

A test that calls a method but never asserts anything **always passes**, giving false confidence.

**Why this bites:** without an `Assert`, the test proves nothing. Every test should assert a specific
expected outcome.

# Common Mistakes

- **No assertion** (or asserting nothing meaningful) — the test can't fail for the right reason.
- **Testing implementation details** instead of observable behavior — brittle tests that break on refactors.
- **Depending on real time/network/DB** in unit tests — use fakes for determinism and speed.
- **One giant test** covering many things — prefer small, focused tests named for the behavior.

# Best Practices

- Name tests for **behavior**: `Method_Scenario_ExpectedResult`.
- Follow **arrange-act-assert**; test **one behavior** per test.
- Use **`[Theory]`** to cover many inputs without duplication.
- **Inject dependencies** as interfaces and use **fakes** to keep unit tests fast and deterministic.
- Run **`dotnet test`** often (and in CI) so regressions surface immediately.

# Summary

- A **unit test** runs a small piece of code and **asserts** the result; **xUnit** is a common framework.
- Write **`[Fact]`** for single cases and **`[Theory]` + `[InlineData]`** for data-driven cases.
- Structure tests as **arrange-act-assert**; assert with `Assert.Equal`, `Assert.Throws`, etc.
- Test code with dependencies by injecting **fakes** through interfaces.
- Run everything with **`dotnet test`**; keep tests focused, behavior-named, and deterministic.

# Flash Cards

Q: What's the difference between [Fact] and [Theory] in xUnit?
A: [Fact] is a single test with no parameters; [Theory] runs the same test logic multiple times with different inputs supplied by [InlineData] (or other data sources).

Q: What are the three phases of a well-structured test?
A: Arrange (set up inputs and objects), Act (invoke the code under test), Assert (verify the outcome).

Q: How do you test that a method throws an expected exception in xUnit?
A: Use Assert.Throws<TException>(() => code) — the test passes only if that exception type is thrown.

Q: Why inject a fake dependency (like a FixedClock) in a unit test?
A: To make the test deterministic and fast by controlling the dependency, so you test your logic rather than a real clock, database, or network.

Q: Why is a test with no assertion a problem?
A: It always passes (it can only fail by throwing), so it verifies nothing and gives false confidence. Every test should assert a specific expected result.

Q: Which command runs your tests, and what does it do?
A: `dotnet test` builds the test project(s) and runs all tests, reporting how many passed/failed with details for failures.

# Exercises

### Easy
Create an xUnit project and write a `[Fact]` that verifies a `Calculator.Add(2, 3)` returns 5. Run it with
`dotnet test`.

### Medium
Add a `[Theory]` with several `[InlineData]` cases for a `Multiply` method, including zero and negatives.
Add a `[Fact]` using `Assert.Throws` for a `Divide` by zero.

### Challenging
Given a `Greeter(IClock clock)` that greets based on the hour, write a hand-written `FakeClock` and tests
covering morning, afternoon, and evening. Explain why depending on `IClock` (instead of `DateTime.Now`)
made the tests possible.

# Further Reading

- .NET — *Unit testing in .NET*: <https://learn.microsoft.com/dotnet/core/testing/>
- .NET — *Unit test with xUnit (tutorial)*: <https://learn.microsoft.com/dotnet/core/testing/unit-testing-with-dotnet-test>
- xUnit — *Getting started*: <https://xunit.net/docs/getting-started/v3/getting-started>
- .NET — *Unit testing best practices*: <https://learn.microsoft.com/dotnet/core/testing/unit-testing-best-practices>
- .NET — *`dotnet test`*: <https://learn.microsoft.com/dotnet/core/tools/dotnet-test>
