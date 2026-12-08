---
slug: linq-ordering-and-aggregation
title: "Ordering, grouping and aggregation"
topic: linq-queries
kind: task
summary: "Sort with OrderBy/ThenBy, summarize groups with GroupBy, CountBy, and AggregateBy, and test sequences with Sum, Any, and All."
goal: "Sort, group, count, and aggregate C# collections using OrderBy, CountBy, AggregateBy, Sum, Any, and All."
requires: [linq-filtering-and-projection]
aliases: [ordering-and-grouping, aggregation-and-quantifiers]
api: ["OrderBy", "CountBy", "AggregateBy"]
tags: [linq, sorting, grouping, aggregation]
related: [linq-filtering-and-projection, linq-deferred-execution]
---
## Why you need it

> **Key idea:** LINQ sorts multi-key tables with **`OrderBy`/`ThenBy`**, totals counts or revenue per key with **`CountBy`/`AggregateBy`**, and checks rules with **`Any`/`All`**.

At closing time, Corner Café needs the highest-priced drinks listed first, cups sold per drink, total revenue per category, and quick checks on whether any item is overpriced.

## Sorting with `OrderBy` and `ThenBy`

Chain `.OrderBy(...)` or `.OrderByDescending(...)` with `.ThenBy(...)` for tie-breakers. Calling `.OrderBy()` a second time would overwrite the first sort instead of breaking ties.

## Grouping and counting with `CountBy` and `AggregateBy`

> **Aggregation:** collapsing many sequence items into summary counts, sums, averages, or per-key totals.

Classic `.GroupBy(...)` allocates a full grouping object holding every element. Since **.NET 9+**, `.CountBy(keySelector)` counts items per key and `.AggregateBy(keySelector, seed, func)` sums values per key directly with far less allocation:

```csharp
// ShiftReport.cs
Sale[] sales =
[
    new("Espresso", "Coffee", 3.00m),
    new("Oat Latte", "Coffee", 4.75m),
    new("Matcha", "Tea", 5.00m),
    new("Espresso", "Coffee", 3.00m)
];

var topPriced = sales.OrderByDescending(s => s.Price).ThenBy(s => s.Drink);
Console.WriteLine($"Top item: {topPriced.First().Drink}");

foreach (var (drink, count) in sales.CountBy(s => s.Drink))
    Console.WriteLine($"{drink}: {count} cup(s)");

foreach (var (cat, total) in sales.AggregateBy(s => s.Category, 0m, (sum, s) => sum + s.Price))
    Console.WriteLine($"{cat} revenue: ${total:F2}");

Console.WriteLine($"Any > $4.50? {sales.Any(s => s.Price > 4.50m)}, All > $2? {sales.All(s => s.Price > 2.00m)}");

record Sale(string Drink, string Category, decimal Price);
```

**Result:**

```text
Top item: Matcha
Espresso: 2 cup(s)
Oat Latte: 1 cup(s)
Matcha: 1 cup(s)
Coffee revenue: $10.75
Tea revenue: $5.00
Any > $4.50? True, All > $2? True
```

> **You might think:** Checking `sales.Count() > 0` is the best way to see if a sequence has at least one item.
>
> **Actually:** `sales.Any()` stops on the very first item, whereas `.Count()` may walk the entire sequence when the underlying `IEnumerable<T>` is not an array or list.

## Try it

**Step 1.** Save `ShiftReport.cs` above and run `dotnet run ShiftReport.cs`.

**Step 2.** Print `$"Total shift revenue: ${sales.Sum(s => s.Price):F2}"` and verify it prints `$15.75`.

## Common mistakes

- **Calling `.OrderBy(...)` twice instead of `.ThenBy(...)`.** `OrderBy(a).OrderBy(b)` discards the `a` ordering and re-sorts completely by `b`. Always use `.ThenBy(...)` for secondary keys.
- **Using `.Count() > 0` instead of `.Any()`.** `.Any()` short-circuits on item #1.
- **Calling `.Average()` or `.Max()` on an empty sequence.** Both throw `InvalidOperationException` on empty collections; guard with `.Any()` or `.DefaultIfEmpty(0m)`.

## Recap

- Chain `OrderBy` / `OrderByDescending` with `ThenBy` for multi-column sorting.
- Reach for `CountBy` and `AggregateBy` (.NET 9+) to count or summarize per key without allocating `IGrouping` lists, or use `GroupBy` when you need the grouped items themselves.
- Use quantifiers `Any(...)` and `All(...)` for short-circuiting existence and validation checks.

**You now know how to sort, group, and aggregate with LINQ.** Next, lesson 11.3 explains when LINQ queries actually run—and how to materialize them safely.
