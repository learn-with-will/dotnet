---
slug: linq-deferred-execution
title: "Deferred execution and materialization"
topic: linq-queries
kind: concept
summary: "Understand lazy LINQ deferred execution, avoid double-enumeration traps, and capture snapshots safely with ToList or ToArray."
goal: "Predict when LINQ queries execute, prevent re-evaluating expensive or mutating queries, and materialize results intentionally."
requires: [linq-ordering-and-aggregation]
aliases: [deferred-execution-and-materialization]
api: ["ToList()", "ToArray()", "IEnumerable<T>"]
tags: [linq, deferred-execution, performance, materialization]
related: [linq-ordering-and-aggregation, efcore-querying-and-tracking]
---
## Why you need it

> **Key idea:** Defining a LINQ query like `queue.Where(...)` builds a **recipe**, not a list—it executes only when you iterate or call **`.ToList()`**.

If Corner Café defines a filtered query, adds one more drink to `queue`, and then loops over the query, the newly added drink shows up! And if you loop over an unmaterialized query twice, every filter and calculation runs twice.

## How deferred execution works

> **Deferred execution:** delaying a LINQ query's evaluation until a caller iterates over it (`foreach`) or requests a result (`ToList()`, `Count()`, `First()`).

> **Materialization:** forcing a deferred LINQ query to evaluate once and store its results in a concrete collection such as `ToList()` or `ToArray()`.

```flow
@steps
src: Source queue | List<string> @primary
query: queue.Where(...) | stores recipe only @blue
snap: .ToList() or foreach | runs filter now @green
res: Concrete List / output | fixed snapshot @amber
src -> query: defines query
= Calling Where or Select returns an enumerable recipe without looping yet.
query -> snap: iterates or materializes
= Loop execution or ToList() runs the predicate on current items in src.
snap -> res: produces values
= A ToList() snapshot stays fixed even if items are added to src later.
```

```csharp
// Program.cs
List<string> queue = ["Espresso", "Latte"];
var longNames = queue.Where(d => d.Length > 5);

queue.Add("Cappuccino");
Console.WriteLine("After adding Cappuccino: " + string.Join(", ", longNames));

List<string> snapshot = queue.Where(d => d.Length > 5).ToList();
queue.Add("Americano");
Console.WriteLine("Materialized snapshot:   " + string.Join(", ", snapshot));
```

**Result:**

```text
After adding Cappuccino: Espresso, Cappuccino
Materialized snapshot:   Espresso, Cappuccino
```

## Immediate versus deferred operators

| Behavior | Operators | When it runs |
|---|---|---|
| **Deferred (lazy)** | `Where`, `Select`, `OrderBy`, `Take`, `Skip` | When iterated (`foreach` / `string.Join`) |
| **Immediate (eager)** | `ToList`, `ToArray`, `ToDictionary`, `Count`, `Sum`, `First` | Immediately at the call site |

> **You might think:** Calling `var items = query;` saves the filtered results in memory once.
>
> **Actually:** Looping over `items` three times runs the filter—or even a file/database query—three separate times. Call `.ToList()` once when a method loops over a query repeatedly.

## Common mistakes

- **Enumerating an expensive query multiple times.** Calling `items.Count()` and then `foreach (var x in items)` on a deferred query executes the pipeline twice. Materialize once with `.ToList()`.
- **Mutating a `List<T>` between defining a query and iterating it without realizing it.** Remember `Where` sees whatever is inside the source collection *at iteration time*, unless you materialized a snapshot earlier.
- **Calling `.ToList()` after every single chained step.** Writing `menu.Where(...).ToList().Select(...).ToList()` allocates extra intermediate lists needlessly; materialize once at the end.

## Recap

- Deferred operators (`Where`, `Select`, `OrderBy`) build a lazy pipeline that runs only when enumerated.
- Immediate operators (`ToList()`, `ToArray()`, `Sum()`, `First()`) execute the query right away.
- Materialize once with `.ToList()` when you need a stable snapshot or plan to iterate multiple times.
- Avoid sprinkling `.ToList()` in the middle of a LINQ chain—let operators stream lazily until the final result.

**You have finished chapter 11.** Next, chapter 12 guards against `null` bugs with nullable reference types, C# 14 `?.=`, exceptions, and `IDisposable`.
