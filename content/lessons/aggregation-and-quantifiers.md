---
slug: aggregation-and-quantifiers
title: "Aggregation and Quantifiers"
topic: linq-and-exceptions
kind: api
summary: "Compute summaries with Count, Sum, and Average, and verify collection predicates with Any, All, and FirstOrDefault."
tags:
  - linq
  - aggregations
  - quantifiers
  - any-all
related:
  - linq-method-and-query-syntax
  - filtering-and-projecting
  - deferred-execution-and-materialization
---

> **In one line:** Compute summary metrics using aggregations (Count, Sum) and inspect boolean conditions using quantifiers (Any, All).

## The idea

LINQ provides immediate execution operators to calculate scalar summaries and test collection properties:

- **Quantifiers**:
  - **`Any(predicate)`**: Returns `true` if at least one element matches the condition; short-circuits immediately upon the first match.
  - **`All(predicate)`**: Returns `true` if every element matches the condition.
- **Element Operators**:
  - **`First()`** vs **`FirstOrDefault()`**: `First()` returns the first match or throws an `InvalidOperationException` if empty. `FirstOrDefault()` returns a default fallback (like `null` or `0`) instead of throwing.
  - **`Single()`** vs **`SingleOrDefault()`**: Guarantees that *exactly one* matching element exists; throws if multiple matches are found.
- **Aggregations**:
  - **`Count()`**, **`Sum()`**, **`Average()`**, **`Min()`**, **`Max()`**: Computes mathematical summaries.

| Operator | Return Type | Throws on Empty? | Short-Circuits? |
|---|---|---|---|
| `Any(p)` | `bool` | No (returns false) | Yes (on first match) |
| `All(p)` | `bool` | No (returns true) | Yes (on first non-match) |
| `First()` | `T` | Yes (`InvalidOperationException`) | Yes |
| `FirstOrDefault()` | `T?` | No (returns `default`) | Yes |
| `Sum()` | Numeric | No (returns 0) | No (inspects all) |

> **Tip:** Never use `collection.Count() > 0` to test if a collection has items. Calling `Count()` may count millions of items, whereas `collection.Any()` stops after inspecting the single first element.

## See it

Apply quantifiers, aggregations, and safe retrieval:

```csharp
using System.Linq;

List<decimal> transactions = [150m, 45m, 1200m, 85m];

// Efficient existence checks with Any()
bool hasLargeTransaction = transactions.Any(t => t > 1000m);

// Mathematical summaries
decimal totalVolume = transactions.Sum();
decimal averageTxn = transactions.Average();

// Safe element retrieval without exceptions
decimal firstSmall = transactions.FirstOrDefault(t => t < 10m); // 0 (default)

Console.WriteLine($"Has large: {hasLargeTransaction}");
Console.WriteLine($"Total: {totalVolume:C}, Avg: {averageTxn:C}");
Console.WriteLine($"First small (< $10): {firstSmall:C}");
```

The `Any()` method evaluates instantly without enumerating the entire list.

## Go deeper

For custom aggregations beyond standard math, LINQ provides **`Aggregate()`** (the functional fold/reduce operation). For example: `numbers.Aggregate((acc, n) => acc * n)` computes the factorial product of an entire sequence using an accumulator.

Declarative querying with LINQ combined with structured exception handling enables developers to write expressive, reliable data pipelines. Understanding deferred execution ensures that collection transformations run only when needed, while deterministic resource management with IDisposable guarantees that external operating system handles are released promptly under all operational conditions.

## Watch out

- Calling First() or Single() on an empty collection throws an InvalidOperationException; prefer FirstOrDefault().
- Single() and SingleOrDefault() must inspect the entire collection to verify no second matching item exists.

## Remember

- Use Any() to check for elements efficiently; never use Count() > 0.
- FirstOrDefault() returns default (null or 0) rather than throwing when no match is found.
- Sum, Average, Min, and Max compute scalar mathematical aggregations.
