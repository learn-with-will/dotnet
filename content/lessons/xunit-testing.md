---
slug: xunit-testing
title: "Unit testing with xUnit"
topic: testing
kind: task
summary: "Write fast automated tests with xUnit [Fact] and [Theory] attributes, verify values and exceptions with Assert, and follow Arrange-Act-Assert."
goal: "Scaffold an xUnit test project, write Fact and Theory tests using Assert, and avoid common assertion mistakes."
requires: [dates-and-timeprovider]
aliases: [xunit-facts-and-theories, assertions-and-fluent-assertions]
api: ["[Fact]", "[Theory]", "Assert.Equal"]
tags: [testing, xunit, assertions, tdd]
related: [test-doubles-and-coverage, project-cafe-order-manager]
---
## Why you need it

> **Key idea:** Automated **xUnit** tests verify Corner Café pricing, discounts, and validation rules in milliseconds on every edit.

Clicking through console menus by hand misses regressions the moment your code grows. A single `dotnet test` run checks every rule automatically.

## `[Fact]`, `[Theory]`, and `Assert`

> **Unit test:** an automated test that checks one small behavior in isolation using an Arrange, Act, Assert structure.

Scaffold a test project with `dotnet new xunit -o Cafe.Tests` and link your app with `dotnet add reference`.

| Attribute / Helper | Purpose | Example |
|---|---|---|
| `[Fact]` | Single fixed test case | Verifying one receipt total |
| `[Theory]` + `[InlineData(...)]` | Same test run across multiple inputs | Testing `0`, `-1`, `-5` bad quantities |
| `Assert.Equal(expected, actual)` | Checks value equality | Always put **expected first** |
| `Assert.Throws<T>(() => ...)` | Verifies an expected exception | Checking invalid input guards |

xUnit's built-in `Assert` methods cover nearly every assertion cleanly with zero extra packages. (Note: if you see older guides using `FluentAssertions`, its v8 release switched to a commercial license; **Shouldly** and **AwesomeAssertions** remain free open-source alternatives if you want fluent chaining.)

```csharp
// PricingTests.cs
public class PricingTests
{
    [Fact]
    public void ComputeTax_RoundsHalfCentUp()
    {
        decimal tax = Math.Round(16.00m * 0.08m, 2, MidpointRounding.AwayFromZero);
        Assert.Equal(1.28m, tax);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-2)]
    public void ValidateQty_NonPositive_Throws(int qty)
    {
        Assert.Throws<ArgumentOutOfRangeException>(
            () => ArgumentOutOfRangeException.ThrowIfNegativeOrZero(qty));
    }
}
```

> **You might think:** Passing `(actual, expected)` to `Assert.Equal` works just as well as `(expected, actual)`.
>
> **Actually:** When a test fails, xUnit prints `Expected: <first arg>, Actual: <second arg>`. Swapping them flips the error report and misleads debugging!

## Try it

**Step 1.** Create a scratch xUnit project and run the tests:

```bash
dotnet new xunit -o Cafe.Tests
cd Cafe.Tests
dotnet test
```

**Step 2.** Replace `UnitTest1.cs` with `PricingTests.cs` above, run `dotnet test`, and confirm all 3 test cases pass (`Passed: 3`).

## Common mistakes

- **Swapping expected and actual in `Assert.Equal`.** Always write `Assert.Equal(expected, actual)` so failure messages read accurately.
- **Calling a throwing method directly instead of passing a lambda to `Assert.Throws`.** Write `Assert.Throws<ArgumentException>(() => DoWork());`, not `Assert.Throws<ArgumentException>(DoWork());`.
- **Sharing mutable static state between `[Fact]` methods.** xUnit creates a fresh test class instance per test; avoid `static` fields so tests never interfere with each other.

## Recap

- Use `[Fact]` for single scenarios and `[Theory]` + `[InlineData]` for data-driven cases.
- Follow Arrange, Act, Assert inside each test, keeping `expected` first in `Assert.Equal(expected, actual)`.
- Pass a lambda `() => ...` to `Assert.Throws<TException>`.
- Rely on built-in xUnit `Assert` (or open-source `Shouldly` / `AwesomeAssertions`) to keep dependencies lightweight and license-clean.

**You now know xUnit basics.** Next, lesson 14.2 isolates dependencies with test doubles and measures code coverage with `dotnet test`.
