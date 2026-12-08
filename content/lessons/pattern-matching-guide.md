---
slug: pattern-matching-guide
title: "Pattern matching in depth"
topic: data-modeling-and-patterns
kind: task
summary: "Inspect types, nested properties, numeric ranges, and list shapes in one concise switch expression."
goal: "Combine declaration, property, relational, list, and when-guard patterns to branch cleanly on complex C# data."
requires: [enums-and-flags-guide]
aliases: [type-and-declaration-patterns, property-and-relational-patterns, switch-expressions-and-when-guards]
api: ["is", "switch", "when"]
tags: [pattern-matching, switch, records, csharp]
related: [switch-expressions, records-and-with]
---
## Why you need it

> **Key idea:** **Pattern matching** tests an object's **type**, **properties**, and **shape** in one readable expression without manual casts.

Corner Café orders mix `DrinkOrder` and `PastryOrder` records. Instead of chaining `if (item is DrinkOrder) { var d = (DrinkOrder)item; ... }`, C# patterns inspect and bind values in one step.

## Type, property, and relational patterns

> **Pattern matching:** testing whether an expression matches a specific type, property shape, or condition while binding matched values to variables.

| Pattern | Syntax Example | Matches when |
|---|---|---|
| Declaration | `DrinkOrder d` | `item` is a `DrinkOrder`, bound to `d` |
| Property | `DrinkOrder { Size: "L", IsIced: true } d` | Both properties match |
| Relational | `PastryOrder { Qty: >= 3 } p` | `Qty` is at least 3 |
| Logical | `is not null and > 0` | Combines `not`, `and`, `or` |
| `when` guard | `DrinkOrder d when d.Name.StartsWith("Oat")` | Extra boolean condition holds |

```csharp
// Program.cs
OrderItem[] items =
[
    new DrinkOrder("Oat Latte", "L", true),
    new DrinkOrder("Espresso", "S", false),
    new PastryOrder("Croissant", 3)
];

foreach (var item in items)
{
    string msg = item switch
    {
        DrinkOrder { Size: "L", IsIced: true } d => $"Large iced {d.Name} (+cup sleeve)",
        DrinkOrder d => $"Standard {d.Size} {d.Name}",
        PastryOrder { Qty: >= 3 } p => $"Box of {p.Qty} {p.Name}s (10% off)",
        PastryOrder p => $"{p.Qty}x {p.Name}",
        _ => "Unknown item"
    };
    Console.WriteLine(msg);
}
```

```csharp
// OrderModels.cs
abstract record OrderItem(string Name);
sealed record DrinkOrder(string Name, string Size, bool IsIced) : OrderItem(Name);
sealed record PastryOrder(string Name, int Qty) : OrderItem(Name);
```

**Result:**

```text
Large iced Oat Latte (+cup sleeve)
Standard S Espresso
Box of 3 Croissants (10% off)
```

## List patterns (C# 11+)

> **Key idea:** **List patterns** (`[5, ..]`, `[]`, `[first, _, last]`) match array and list shapes cleanly.

```csharp
// Ratings.cs
int[] scores = [5, 5, 4];
string rating = scores switch
{
    [5, ..] => "Started with 5 stars",
    [] => "No ratings",
    _ => "Mixed"
};

Console.WriteLine(rating);
```

**Result:**

```text
Started with 5 stars
```

> **You might think:** Putting `DrinkOrder d => ...` before `DrinkOrder { Size: "L" } d => ...` still runs the specific large-drink arm.
>
> **Actually:** C# arms evaluate top-to-bottom. A broad pattern placed above a narrower one triggers `error CS8510: The pattern is unreachable` and catches everything first.

## Try it

**Step 1.** Put `Program.cs` and `OrderModels.cs` into a console file or project, and add a `when` guard arm for `DrinkOrder d when d.Name.Contains("Espresso")` returning `"Quick shot: " + d.Name`.

**Step 2.** Run `dotnet run` and confirm the espresso arm runs before the general `DrinkOrder d` fallback.

## Common mistakes

- **Placing general patterns before specific ones.** Putting `DrinkOrder d` before `DrinkOrder { Size: "L" } d` fails with `error CS8510: The pattern is unreachable`. Order arms from most specific to most general.
- **Using `&&` instead of `and` inside a pattern.** Inside patterns (`>= 6 and < 12`), use `and`, `or`, and `not`—reserve `&&` for boolean expressions inside `when` clauses.
- **Ignoring null inputs.** If `item` can be `null`, include an explicit `null => ...` arm or let `_` handle it cleanly.

## Recap

- Declaration (`DrinkOrder d`), property (`{ Size: "L" }`), and relational (`>= 3`) patterns inspect objects without manual casts.
- Use `when` guards for conditions that involve methods or multi-property comparisons.
- Use C# 11 list patterns (`[5, ..]`, `[]`) to match sequence lengths and elements.
- Always list more specific arms before general fallback arms and end with `_`.

**You have finished chapter 9.** Next, chapter 10 covers generics, delegates, lambdas, events, and C# 14 extension members.
