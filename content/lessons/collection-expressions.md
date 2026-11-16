---
slug: collection-expressions
title: "Collection Expressions and Spread"
topic: collections-and-classes
kind: technique
summary: "Initialize arrays, lists, spans, and sets with modern unified collection expressions and spread elements."
tags:
  - collection-expressions
  - spread
  - modern-csharp
  - syntax
related:
  - fixed-size-arrays
  - generic-list
  - dictionaries-and-hashsets
---

> **In one line:** Collection expressions provide a concise bracket syntax [...] with the spread operator (..) to create any collection.

## The idea

Historically, every collection type in C# required its own distinct initialization syntax: arrays used `new int[] { 1, 2 }`, lists used `new List<int> { 1, 2 }`, spans used `stackalloc int[] { 1, 2 }`, and sets used `new HashSet<int> { 1, 2 }`.

Modern C# unifies collection initialization through **collection expressions** using brackets: `[item1, item2, ...]`. The compiler automatically inspects the target type and generates the most efficient initialization code for that specific collection.

Furthermore, collection expressions include the **spread element (`..`)**, which expands an existing collection inline into a new one.

| Target Type | Modern Collection Expression | What Compiler Generates |
|---|---|---|
| `int[]` | `int[] a = [1, 2, 3];` | Optimized byte array allocation |
| `List<int>` | `List<int> l = [1, 2, 3];` | Instantiates list and populates items |
| `Span<int>` | `Span<int> s = [1, 2, 3];` | Fast stack or static data buffer |
| `HashSet<int>` | `HashSet<int> h = [1, 2, 3];` | Initializes unique hash set |

> **Tip:** The spread operator `..` replaces verbose `Concat` and `AddRange` calls, making collection merging clean and readable.

## See it

Combine collections cleanly using collection expressions and spread:

```csharp
int[] firstBatch = [1, 2, 3];
int[] secondBatch = [4, 5, 6];

// Spread operator (..) expands collections inline
int[] combined = [..firstBatch, ..secondBatch, 7, 8];

// Initializing a dynamic list with modern bracket syntax
List<string> roles = ["Admin", "User", "Guest"];

Console.WriteLine($"Combined length: {combined.Length}"); // Outputs: 8
Console.WriteLine($"Roles count: {roles.Count}");       // Outputs: 3
```

The same bracket syntax initializes arrays, lists, spans, and sets interchangeably.

## Go deeper

Collection expressions are not limited to BCL collections. Any custom class or struct can participate in collection expressions by adding the `[CollectionBuilder]` attribute. The attribute directs the C# compiler to a static factory method that accepts a `ReadOnlySpan<T>` and returns your custom collection type with optimal performance.

Designing clean domain models relies on choosing the optimal collection structures and encapsulating business rules within cohesive class boundaries. By leveraging generic collections tailored for specific access patterns alongside immutable initialization features, systems ensure data integrity across multi-threaded operations and maintain long-term architectural maintainability.

Designing clean domain models relies on choosing the optimal collection structures and encapsulating business rules within cohesive class boundaries. By leveraging generic collections tailored for specific access patterns alongside immutable initialization features, systems ensure data integrity across multi-threaded operations and maintain long-term architectural maintainability.

## Watch out

- Collection expressions require a target-typed context; you cannot write var items = [1, 2]; because the compiler cannot deduce whether you want an array, List, or Span.
- Remember that spreading large collections creates a new copy of all elements; avoid spreading giant datasets in tight loops.

## Remember

- Collection expressions provide a unified bracket syntax [...] across all collection types.
- The spread operator (..) expands existing collections inline into a new collection.
- Target typing is required; explicitly declare the variable type when using collection brackets.
