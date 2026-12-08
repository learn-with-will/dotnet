---
slug: linq-filtering-and-projection
title: "LINQ filtering and projection"
topic: linq-queries
kind: task
summary: "Filter café menus with Where, transform items with Select, and compare LINQ method chaining with SQL-like query syntax."
goal: "Write declarative LINQ queries using Where and Select in method syntax, and recognize equivalent query syntax."
requires: [events-and-extensions]
aliases: [linq-method-and-query-syntax, filtering-and-projecting]
api: ["Where", "Select", "System.Linq"]
tags: [linq, where, select, collections]
related: [linq-ordering-and-aggregation, linq-deferred-execution]
---
## Why you need it

> **Key idea:** **LINQ** lets you filter and reshape any collection in a declarative pipeline instead of writing manual `foreach` loops and temporary lists.

Corner Café often wants a formatted list of coffee-only labels or premium drinks costing at least `$4.00`. Writing new loops and `List<string>` variables for every report quickly adds clutter.

## Method syntax versus query syntax

> **LINQ (Language-Integrated Query):** a set of extension methods (`System.Linq`) and query keywords that filter, transform, and aggregate sequences uniformly.

Method syntax chains calls (`menu.Where(...).Select(...)`), while query syntax looks like SQL (`from m in menu where ... select ...`). Both compile to the exact same method calls. Most C# teams prefer method syntax because every LINQ operator (such as `.CountBy()` or `.FirstOrDefault()`) is available there.

```csharp
// MenuQueries.cs
MenuItem[] menu =
[
    new("Espresso", "Coffee", 3.00m),
    new("Oat Latte", "Coffee", 4.75m),
    new("Matcha", "Tea", 5.00m),
    new("Croissant", "Bakery", 3.50m)
];

var coffeeLabels = menu
    .Where(m => m.Category == "Coffee")
    .Select(m => $"{m.Name} (${m.Price:F2})");

foreach (string label in coffeeLabels) Console.WriteLine(label);

var queryLabels = from m in menu
                  where m.Price >= 4.00m
                  select m.Name;
Console.WriteLine("Premium: " + string.Join(", ", queryLabels));

record MenuItem(string Name, string Category, decimal Price);
```

**Result:**

```text
Espresso ($3.00)
Oat Latte ($4.75)
Premium: Oat Latte, Matcha
```

> **You might think:** `Where` and `Select` modify the original `menu` array in place.
>
> **Actually:** LINQ never mutates the source sequence. Each operator yields a new stream (`IEnumerable<T>`) leaving `menu` untouched.

## Try it

**Step 1.** Create `TeaFilter.cs` and run `dotnet run TeaFilter.cs`:

```csharp
// TeaFilter.cs
MenuItem[] menu =
[
    new("Espresso", "Coffee", 3.00m),
    new("Matcha", "Tea", 5.00m),
    new("Chai", "Tea", 4.25m)
];

var teas = menu
    .Where(m => m.Category == "Tea")
    .Select(m => m.Name.ToUpperInvariant());

Console.WriteLine(string.Join(", ", teas));

record MenuItem(string Name, string Category, decimal Price);
```

**Result:**

```text
MATCHA, CHAI
```

**Step 2.** Chain `.Where(m => m.Price < 4.50m)` before `.Select(...)` and confirm only `CHAI` prints.

## Common mistakes

- **Calling `Select` before `Where` and losing needed properties.** Once `.Select(m => m.Name)` turns `MenuItem` into `string`, a later `.Where(...)` can no longer inspect `m.Price`. Filter first, project second.
- **Expecting LINQ queries to mutate the source `List<T>`.** Assign the query or call `.ToList()` when you want a stored result.
- **Using `.First()` on an empty filter result.** `.First()` throws `InvalidOperationException` when nothing matches; use `.FirstOrDefault()` when an empty match is valid.

## Recap

- LINQ (`System.Linq`) provides declarative queries over arrays, lists, dictionaries, and database sets.
- `Where` filters items by a boolean predicate; `Select` projects each item into a new shape.
- Method syntax (`Where(...).Select(...)`) and query syntax (`from ... where ... select ...`) compile identically; method syntax exposes every LINQ operator.
- Filter with `Where` before projecting with `Select` so all source properties stay available.

**You now know how to filter and project sequences with LINQ.** Next, lesson 11.2 sorts, groups, and summarizes data with `OrderBy`, `CountBy`, `AggregateBy`, and `Any`/`All`.
