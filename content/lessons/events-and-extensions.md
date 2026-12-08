---
slug: events-and-extensions
title: "Events and C# 14 extension members"
topic: generics-and-delegates
kind: task
summary: "Publish notifications safely with EventHandler<T>, and add instance or static extension properties and methods with C# 14 extension blocks."
goal: "Raise and subscribe to standard .NET events safely and write C# 14 extension blocks for methods, properties, and static members."
requires: [delegates-and-lambdas]
aliases: [events-and-eventhandlers]
api: ["event EventHandler<T>", "extension(...)"]
tags: [events, extensions, csharp14, delegates]
related: [delegates-and-lambdas, linq-filtering-and-projection]
---
## Why you need it

> **Key idea:** **`event`** lets classes notify subscribers safely without exposing the underlying delegate, while **C# 14 `extension(...)` blocks** add properties and methods to existing types cleanly.

When Corner Café places an order, the kitchen display and receipt printer both want a notification without `OrderTracker` hardcoding them. Meanwhile, you also want clean helpers like `price.AsCurrency` on built-in `decimal` values.

## Publishing notifications with `event` and `EventHandler<T>`

> **Event:** a delegate member restricted with `event` so external code can only subscribe (`+=`) or unsubscribe (`-=`), never overwrite or invoke the list directly.

Use the standard `EventHandler<TEventArgs>` pattern and raise it safely with the null-conditional `?.Invoke(...)`:

```csharp
// EventsDemo.cs
var tracker = new OrderTracker();
tracker.OrderPlaced += (sender, e) => Console.WriteLine($"Order #{e.OrderId}: {e.Drink}");
tracker.Place("Oat Latte");

class OrderPlacedEventArgs(int orderId, string drink) : EventArgs
{
    public int OrderId { get; } = orderId;
    public string Drink { get; } = drink;
}

class OrderTracker
{
    private int _nextId = 1;
    public event EventHandler<OrderPlacedEventArgs>? OrderPlaced;
    public void Place(string drink) => OrderPlaced?.Invoke(this, new(_nextId++, drink));
}
```

**Result:**

```text
Order #1: Oat Latte
```

## C# 14 extension members (`extension(...)` blocks)

> **Key idea:** Since **C# 14 (.NET 10)**, an **`extension(...)` block** inside a `static` class lets you add **extension properties**, **extension methods**, and even **static extension members** to any type.

> **Extension member:** a member declared inside a `static` class that callers access as if it were defined directly on the target type (such as `price.AsCurrency`).

Before C# 14, extension methods only worked as `static` methods with a `this` first parameter, and extension properties were impossible. C# 14 lets you write an `extension(decimal price)` block for instance helpers, or `extension(decimal)` (no parameter name) for static helpers like `decimal.CafeTaxRate`:

```csharp
// ExtensionsDemo.cs
decimal price = 4.75m;
Console.WriteLine($"Formatted: {price.AsCurrency}, Discounted: {price.WithDiscount(10).AsCurrency}");
Console.WriteLine($"Empty array? {Array.Empty<string>().IsEmpty}, Tax rate: {decimal.CafeTaxRate}");

static class CafeExtensions
{
    extension(decimal price)
    {
        public string AsCurrency => $"${price:F2}";
        public decimal WithDiscount(int percent) => Math.Round(price * (1m - percent / 100m), 2);
    }

    extension(decimal) { public static decimal CafeTaxRate => 0.08m; }
    extension<T>(T[] source) { public bool IsEmpty => source.Length == 0; }
}
```

**Result:**

```text
Formatted: $4.75, Discounted: $4.28
Empty array? True, Tax rate: 0.08
```

> **You might think:** Extension members can reach into `private` fields of `decimal` or `string`.
>
> **Actually:** Extension members are strictly syntactic sugar over `static` helpers—they only access `public` members of the receiver type.

## Try it

**Step 1.** Save `ExtensionsDemo.cs` above and run `dotnet run ExtensionsDemo.cs`.

**Step 2.** Add a second static extension method `public static decimal FromCents(int cents) => cents / 100m;` inside `extension(decimal)` and call `decimal.FromCents(475).AsCurrency`.

## Common mistakes

- **Calling `OrderPlaced(this, args)` without checking for `null`.** If zero subscribers are attached, `OrderPlaced` is `null` and throws `NullReferenceException`. Always write `OrderPlaced?.Invoke(this, args);`.
- **Forgetting to unsubscribe long-lived objects.** If a publisher outlives a short-lived subscriber, keep a reference or unsubscribe with `-=` to avoid keeping the subscriber alive in memory.
- **Putting `extension(...)` inside a non-`static` class.** Extension blocks are only valid inside top-level non-generic `static` classes (`CS1106`).

## Recap

- Declare events with `event EventHandler<TEventArgs>?` so callers can attach (`+=`) and detach (`-=`) safely.
- Raise events with `?.Invoke(this, args)` so zero subscribers never throws.
- Use C# 14 `extension(Type receiver)` blocks in `static` classes to add both extension methods and extension properties.
- Use `extension(Type)` without a receiver variable name to add static extension members like `decimal.CafeTaxRate`.

**You have finished chapter 10.** Next, chapter 11 queries, filters, groups, and transforms Corner Café collections declaratively with LINQ.
