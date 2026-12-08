---
slug: project-cafe-order-manager
title: "Project: Corner Café order manager"
topic: testing
kind: build
summary: "Build a two-project Corner Café order manager class library and xUnit test suite using TimeProvider and fake doubles."
goal: "Create a class library and xUnit test project for Corner Café orders, inject IOrderNotifier and TimeProvider, and verify behavior with dotnet test."
requires: [test-doubles-and-coverage]
aliases: []
tags: [project, xunit, testing, timeprovider]
related: [xunit-testing, test-doubles-and-coverage]
---
## What you'll build

> **Key idea:** Separate Corner Café's business logic into a **class library** and verify happy-hour pricing, notifications, and validation guards in an **xUnit suite**.

A two-project .NET 10 solution (`CafeOrders` + `CafeOrders.Tests`) where `dotnet test` runs 3 passing tests in milliseconds:

```text
Passed!  - Failed:     0, Passed:     3, Skipped:     0, Total:     3
```

- `OrderManager` accepts `IOrderNotifier` and `TimeProvider` via its primary constructor.
- Between 14:00 and 16:59 UTC, `Total()` applies a 10% happy-hour discount before tax and notifies `IOrderNotifier`.
- `OrderManagerTests` verifies exact `decimal` totals with `FakeClock`, recorded alerts with `FakeNotifier`, and invalid quantities with `[Theory]` + `Assert.Throws`.

## Steps

**Step 1. Scaffold both projects and link them.** Run:

```bash
dotnet new classlib -o CafeOrders
dotnet new xunit -o CafeOrders.Tests
dotnet add CafeOrders.Tests reference CafeOrders
```

**Step 2. Implement `OrderManager` in `CafeOrders/OrderManager.cs`.** Define `IOrderNotifier`, `OrderLine`, and `OrderManager(IOrderNotifier notifier, TimeProvider clock)`. Guard `Add(...)` with `ArgumentException.ThrowIfNullOrWhiteSpace` and `ArgumentOutOfRangeException.ThrowIfNegativeOrZero`. In `Total(decimal taxRate = 0.08m)`, apply `0.90m` during UTC hours `>= 14 and < 17`, round tax away from zero, and notify `$"Total ${grand:F2}"`.

**Step 3. Write `FakeNotifier`, `FakeClock`, and `OrderManagerTests` in `CafeOrders.Tests/OrderManagerTests.cs`.** Add one `[Fact]` testing 2 Lattes at `$5.00m` during happy hour (`utcHour: 15`) with `0.10m` tax (expecting `9.90m` and `"Total $9.90"`), plus one `[Theory]` testing `0` and `-2` quantities.

**Step 4. Run tests and coverage.** Execute `dotnet test CafeOrders.Tests --collect:"XPlat Code Coverage"`.

## Check your work

1. Run `dotnet test CafeOrders.Tests`.
2. Confirm `Passed: 3, Failed: 0`.
3. Change `new FakeClock(15)` to `new FakeClock(10)` temporarily and confirm `Total_AppliesHappyHourDiscount_AndNotifies` fails with `Expected: 9.90, Actual: 11.00`.
4. Revert back to `15` and confirm all 3 tests pass again.

## Solution

```csharp
// CafeOrders/OrderManager.cs
namespace CafeOrders;

public interface IOrderNotifier { void Notify(string message); }
public record OrderLine(string Drink, decimal Price, int Qty);

public sealed class OrderManager(IOrderNotifier notifier, TimeProvider clock)
{
    public List<OrderLine> Lines { get; } = [];
    public void Add(string drink, decimal price, int qty)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(drink);
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(qty);
        Lines.Add(new(drink, price, qty));
    }
    public decimal Total(decimal taxRate = 0.08m)
    {
        decimal sub = Lines.Sum(l => l.Price * l.Qty);
        decimal disc = clock.GetUtcNow().Hour is >= 14 and < 17 ? sub * 0.90m : sub;
        decimal grand = Math.Round(disc * (1m + taxRate), 2, MidpointRounding.AwayFromZero);
        notifier.Notify($"Total ${grand:F2}");
        return grand;
    }
}
```

```csharp
// CafeOrders.Tests/Fakes.cs
using CafeOrders;

namespace CafeOrders.Tests;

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

```csharp
// CafeOrders.Tests/OrderManagerTests.cs
using CafeOrders;

namespace CafeOrders.Tests;

public class OrderManagerTests
{
    [Fact]
    public void Total_AppliesHappyHourDiscount_AndNotifies()
    {
        var notifier = new FakeNotifier();
        var mgr = new OrderManager(notifier, new FakeClock(15));
        mgr.Add("Latte", 5.00m, 2);
        Assert.Equal(9.90m, mgr.Total(taxRate: 0.10m));
        Assert.Equal(["Total $9.90"], notifier.Messages);
    }

    [Theory, InlineData(0), InlineData(-2)]
    public void Add_NonPositiveQty_Throws(int badQty)
    {
        var mgr = new OrderManager(new FakeNotifier(), TimeProvider.System);
        Assert.Throws<ArgumentOutOfRangeException>(() => mgr.Add("Espresso", 3.00m, badQty));
    }
}
```

## Recap

- Splitting domain logic into a `classlib` keeps business rules independent of console or web I/O.
- Injecting `IOrderNotifier` and `TimeProvider` makes happy-hour timing and side effects 100% deterministic in tests.
- Combining `[Fact]`, `[Theory]`, and `dotnet test --collect:"XPlat Code Coverage"` gives fast confidence before shipping.

**You have finished Track 2 (Building real programs)!** Next, Track 3 (Production .NET) opens with Chapter 15 on `async`/`await`, `Task` coordination, and cancellation.
