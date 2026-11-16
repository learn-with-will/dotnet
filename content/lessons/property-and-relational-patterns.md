---
slug: property-and-relational-patterns
title: "Property and Relational Patterns"
topic: structs-records-patterns
kind: technique
summary: "Test object properties and numerical ranges directly without awkward chained boolean expressions."
tags:
  - property-patterns
  - relational-patterns
  - ranges
  - pattern-matching
related:
  - enums-and-flags
  - type-and-declaration-patterns
  - switch-expressions-and-when-guards
---

> **In one line:** Property patterns inspect object fields directly, while relational patterns evaluate numeric comparisons.

## The idea

Modern C# allows pattern matching to inspect the internal properties of objects and compare numeric ranges without writing long, repetitive boolean expressions.

1. **Property Patterns (`{ Property: pattern }`)**: Inspects one or more properties of an object directly. You can match constants, nested properties, or relational ranges inside the braces.
2. **Relational Patterns (`<, <=, >, >=`)**: Tests whether a number falls within a specific relational boundary.
3. **Logical Combinators (`and`, `or`, `not`)**: Combines patterns naturally without using C-style symbols (`&&`, `||`, `!`).

| Pattern Kind | Example | Meaning |
|---|---|---|
| **Property** | `user is { IsActive: true, Age: >= 18 }` | Matches active adults |
| **Relational** | `score is >= 90` | Checks numerical comparison |
| **Combined** | `temp is >= 20 and <= 25` | Checks range inclusivity |
| **Nested** | `order is { Customer.Address.City: "Seattle" }` | Matches deep property value |

> **Tip:** Property patterns automatically include a null check: if the object being inspected is null, the pattern evaluates to `false` safely without throwing `NullReferenceException`.

## See it

Combine property and relational patterns:

```csharp
public record Order(decimal Total, bool IsExpedited, string CustomerType);

public static decimal CalculateDiscount(Order order) => order switch
{
    // Property pattern combining relational comparisons and values
    { Total: >= 500m, CustomerType: "VIP" } => 0.20m, // 20% discount
    { Total: >= 200m }                      => 0.10m, // 10% discount
    { IsExpedited: true }                  => 0.00m, // No discount for rush
    _                                      => 0.05m  // Default 5%
};

var order = new Order(650m, false, "VIP");
Console.WriteLine($"Discount: {CalculateDiscount(order):P0}"); // Outputs: 20%
```

The logic expresses complex business conditions declaratively without nested `if` trees.

## Go deeper

C# 11 introduced **list patterns**, allowing you to match against elements in an array or list:
- `[1, 2, 3]`: Matches a collection with exactly those three elements.
- `[1, ..]`: Matches any collection starting with `1`.
- `[.., var last]`: Captures the final element of any non-empty collection.

Modern C# unifies high-performance memory efficiency with expressive data modeling through immutable records, stack-allocated structs, and pattern matching. By inspecting data shapes declaratively and preserving value semantics across architectural layers, developers eliminate defensive copying and ensure deterministic equality comparisons across distributed services.

Modern C# unifies high-performance memory efficiency with expressive data modeling through immutable records, stack-allocated structs, and pattern matching. By inspecting data shapes declaratively and preserving value semantics across architectural layers, developers eliminate defensive copying and ensure deterministic equality comparisons across distributed services.

## Watch out

- Do not use && and || inside pattern expressions; patterns require the keywords and and or.
- Ensure pattern branches in switch expressions are ordered from most specific to most general.

## Remember

- Property patterns inspect object fields and sub-properties cleanly.
- Relational patterns (<, <=, >, >=) evaluate numeric ranges declaratively.
- Combine pattern rules using natural language keywords: and, or, and not.
