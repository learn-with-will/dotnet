---
slug: xunit-facts-and-theories
title: "xUnit Unit Testing: Fact and Theory"
topic: testing-and-deployment
kind: technique
summary: "Write automated tests with xUnit, distinguishing fixed [Fact] tests from parameterized [Theory] data tests."
tags:
  - xunit
  - testing
  - fact
  - theory
related:
  - assertions-and-fluent-assertions
  - test-doubles-and-mocking
  - dotnet-test-cli-and-coverage
---

> **In one line:** xUnit tests use [Fact] for invariant single tests and [Theory] with [InlineData] for parameterized test suites.

## The idea

Automated unit testing proves that software behaves correctly and prevents regressions when refactoring. **xUnit** is the premier, industry-standard testing framework for .NET, used by Microsoft to test the .NET runtime itself.

xUnit differentiates between two kinds of test methods:
1. **`[Fact]`**: A test that asserts invariant conditions. It takes no parameters and tests a single specific scenario.
2. **`[Theory]`**: A data-driven, parameterized test that executes multiple times against different input data. Data rows are supplied using attributes like **`[InlineData]`**.

Well-structured tests follow the **AAA Pattern (Arrange, Act, Assert)**:
- **Arrange**: Initialize objects, configure inputs, and set up preconditions.
- **Act**: Execute the specific method being tested.
- **Assert**: Verify that the actual output matches expected results.

| Attribute | Parameters | Runs | Best For |
|---|---|---|---|
| `[Fact]` | None | Exactly once | Fixed scenario tests, edge cases |
| `[Theory]` | Requires data source | Once per data row | Testing ranges, boundary values, formulas |
| `[InlineData(a, b, expected)]` | Supplies row arguments | Passes data to Theory | Supplying test values directly |

> **Tip:** In xUnit, test classes are instantiated fresh for **every single test method**. This guarantees test isolation: tests cannot accidentally leak state or affect each other.

## See it

Write a fixed [Fact] invariant unit test:

```csharp
[Fact]
public void Add_TwoPositiveNumbers_ReturnsCorrectSum()
{
    int a = 10;
    int b = 25;
    int result = a + b;
    Assert.Equal(35, result);
}
```

Write a parameterized [Theory] data-driven test:

```csharp
[Theory]
[InlineData(2, true)]
[InlineData(3, false)]
[InlineData(0, true)]
public void IsEven_ReturnsExpectedResult(int number, bool expected)
{
    bool actual = number % 2 == 0;
    Assert.Equal(expected, actual);
}
```

## Go deeper

For large datasets that cannot be represented cleanly in attributes, xUnit provides **`[MemberData]`** and **`[ClassData]`**. These allow a `[Theory]` to read complex test data (objects, collections, mocked requests) from a static property or dedicated class implementing `IEnumerable<object[]>`.

## Watch out

- A test without an assertion is not a real test; always assert expected values explicitly.
- Do not rely on tests running in any particular order; unit tests must be completely independent and isolated.

## Remember

- Use [Fact] for fixed, single-scenario unit tests.
- Use [Theory] combined with [InlineData] for data-driven parameterized tests.
- Follow the Arrange-Act-Assert (AAA) pattern for readable and maintainable tests.
