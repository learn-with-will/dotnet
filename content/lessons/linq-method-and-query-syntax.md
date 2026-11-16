---
slug: linq-method-and-query-syntax
title: "LINQ Method vs Query Syntax"
topic: linq-and-exceptions
kind: concept
summary: "Express queries declaratively across collections using extension method pipelines or SQL-like query comprehension."
tags:
  - linq
  - query-syntax
  - method-syntax
  - ienumerable
related:
  - filtering-and-projecting
  - ordering-and-grouping
  - deferred-execution-and-materialization
---

> **In one line:** LINQ provides declarative data querying across collections using either extension method pipelines or SQL-like query syntax.

## The idea

**Language Integrated Query (LINQ)** is one of the most celebrated features of C#. It brings first-class declarative querying directly into the C# language, allowing developers to filter, sort, transform, and aggregate data uniformly across in-memory collections, XML, and relational databases.

C# provides two distinct syntaxes for writing LINQ queries:
1. **Method Syntax (Fluent)**: Uses extension methods from `System.Linq.Enumerable` chained together with lambda expressions (`.Where(...).Select(...)`). This is the industry standard idiom in modern .NET.
2. **Query Syntax (Comprehension)**: Uses SQL-like declarative keywords (`from`, `where`, `select`). The C# compiler translates query syntax into method syntax at compile time.

| Feature | Method Syntax (Fluent) | Query Syntax (Comprehension) |
|---|---|---|
| **Style** | Method chaining with lambdas | SQL-like declarative keywords |
| **Availability** | Supports all ~50+ LINQ operators | Supports a subset (where, select, orderby, group, join) |
| **Popularity** | Dominant standard in modern .NET | Preferred for complex multi-variable joins |

> **Tip:** Both syntaxes compile to the exact same Intermediate Language. Most .NET developers prefer method syntax for its composability and full operator coverage.

## See it

Compare method syntax and query syntax querying the same dataset:

```csharp
using System.Linq;

int[] numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

// 1. Method Syntax (Idiomatic standard)
var evenSquaresMethod = numbers
    .Where(n => n % 2 == 0)
    .Select(n => n * n);

// 2. Query Syntax (SQL-like)
var evenSquaresQuery =
    from n in numbers
    where n % 2 == 0
    select n * n;

Console.WriteLine(string.Join(", ", evenSquaresMethod)); // Outputs: 4, 16, 36, 64, 100
```

Both expressions filter even numbers and project them to their squares identically.

## Go deeper

LINQ achieves its universal consistency through the **`IEnumerable<T>`** interface for in-memory collections, and the **`IQueryable<T>`** interface for remote databases. While `IEnumerable<T>` executes compiled C# delegates in RAM, `IQueryable<T>` receives expression trees and translates them into native SQL queries executed directly inside the database engine.

Declarative querying with LINQ combined with structured exception handling enables developers to write expressive, reliable data pipelines. Understanding deferred execution ensures that collection transformations run only when needed, while deterministic resource management with IDisposable guarantees that external operating system handles are released promptly under all operational conditions.

## Watch out

- Do not write procedural for/if loops to filter and map collections when LINQ expresses the intent in a single declarative line.
- Query syntax does not support operators like Take, Skip, Distinct, or Aggregate directly without wrapping in parentheses.

## Remember

- LINQ brings declarative, type-safe data querying directly into C#.
- Method syntax uses chained extension methods and lambdas; query syntax uses SQL-like keywords.
- Both syntaxes compile to identical execution pipelines under the hood.
