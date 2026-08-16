---
id: lesson-15
slug: linq
title: "LINQ"
level: intermediate
order: 15
duration: 24
tags:
  - linq
  - query
  - ienumerable
  - deferred-execution
  - projection
summary: "Querying collections declaratively with Language Integrated Query: method and query syntax, the essential operators (Where, Select, OrderBy, GroupBy, aggregates), deferred execution, and the IEnumerable foundation — plus the multiple-enumeration pitfall."
---

# Learning Objectives

By the end of this lesson you will be able to:

- Explain what **LINQ** is and write it in **method** and **query** syntax.
- Use core operators: **`Where`**, **`Select`**, **`OrderBy`**, **`GroupBy`**, and aggregates.
- Understand **deferred (lazy) execution** and when a query actually runs.
- Avoid the **multiple-enumeration** pitfall by materializing with `ToList`/`ToArray`.

# Why It Matters

Filtering, transforming, sorting, and summarizing collections is everyday work. **LINQ** lets you
express those operations declaratively — *what* you want, not *how* to loop — in a form that reads
almost like a sentence. The same operators work over in-memory collections and (via providers like EF
Core) databases.

# Concept Explanation

### What LINQ is

**LINQ (Language Integrated Query)** adds query operators to C#. Over collections, they're extension
methods on **`IEnumerable<T>`** (in `System.Linq`, covered by implicit usings). Every LINQ query starts
from a data source and applies a pipeline of operators.

### Method syntax

Chain operators, passing lambdas:

```csharp
var people = new List<Person>
{
    new("Ada", 36), new("Alan", 41), new("Grace", 45), new("Edsger", 29)
};

var names = people
    .Where(p => p.Age >= 35)          // filter
    .OrderBy(p => p.Age)              // sort
    .Select(p => p.Name);            // project (map)

foreach (var n in names) Console.WriteLine(n);   // Ada, Alan, Grace

record Person(string Name, int Age);
```

### Query syntax

The same query in a SQL-like form; the compiler translates it to method calls:

```csharp
var names =
    from p in people
    where p.Age >= 35
    orderby p.Age
    select p.Name;
```

Both are equivalent — use whichever reads better. Some operations (like `GroupBy` joins) read nicely in
query syntax; simple chains often read better in method syntax.

### Core operators

- **`Where(predicate)`** — keep matching items.
- **`Select(selector)`** — transform each item (projection/map).
- **`OrderBy` / `OrderByDescending` / `ThenBy`** — sort.
- **`GroupBy(keySelector)`** — group into buckets by a key.
- **`First` / `FirstOrDefault`** — the first item (throws vs returns default if none).
- **`Single` / `SingleOrDefault`** — exactly one (throws if 0 or >1 / >1).
- **`Any` / `All`** — does any/every item match? (return `bool`).
- **`Count` / `Sum` / `Average` / `Min` / `Max`** — aggregates.
- **`Take` / `Skip` / `Distinct`** — paging and de-duplication.
- **`ToList` / `ToArray` / `ToDictionary`** — run the query and collect results.

```csharp
bool anyMinors = people.Any(p => p.Age < 18);
double avgAge  = people.Average(p => p.Age);
var byDecade   = people.GroupBy(p => p.Age / 10 * 10);   // 20s, 30s, 40s...
```

### Deferred (lazy) execution

Most LINQ operators are **deferred**: building a query does **not** run it. It executes when you
**enumerate** it (a `foreach`, or a `ToList`/`Count`/`First`). That means a query re-reads its source
each time you enumerate it — and reflects changes to the source made after the query was defined:

```csharp
var query = people.Where(p => p.Age >= 40);   // nothing runs yet
people.Add(new Person("Linus", 55));           // added BEFORE enumeration
var list = query.ToList();                      // NOW it runs — includes Linus
```

Call **`ToList()`/`ToArray()`** to **materialize** (run once and cache) the results.

# Key Terminology

- **LINQ** — Language Integrated Query; query operators over `IEnumerable<T>` (and more).
- **Method vs query syntax** — chained method calls vs the `from … select` form (equivalent).
- **Projection (`Select`)** — transforming each element into a new shape.
- **Predicate (`Where`)** — a `Func<T,bool>` used to filter.
- **Deferred execution** — the query runs when enumerated, not when defined.
- **Materialize** — force execution and collect (`ToList`/`ToArray`).
- **Aggregate** — a single summary value (`Count`, `Sum`, `Average`, …).

# Options and Trade-offs

| Decision | Option A | Option B | How to choose |
| -------- | -------- | -------- | ------------- |
| Syntax | **method** (chaining) | **query** (`from…select`) | Method for simple pipelines; query for complex joins/grouping that read better in SQL-like form. |
| Single item | `First`/`FirstOrDefault` | `Single`/`SingleOrDefault` | `First` when you want the first of possibly many; `Single` when exactly one is expected (asserts uniqueness). |
| Empty-safe | `FirstOrDefault` | `First` | `FirstOrDefault` returns `default` if none; `First` throws — use it only when you know there's a match. |
| Timing | keep **deferred** | **materialize** (`ToList`) | Materialize when you'll enumerate more than once or want a stable snapshot. |

# Worked Example

Summarize orders by customer:

```csharp
record Order(string Customer, decimal Total);

var orders = new List<Order>
{
    new("Ada", 30m), new("Alan", 20m), new("Ada", 70m), new("Grace", 10m)
};

var summary = orders
    .GroupBy(o => o.Customer)
    .Select(g => new
    {
        Customer = g.Key,
        Count = g.Count(),
        Total = g.Sum(o => o.Total)
    })
    .OrderByDescending(x => x.Total)
    .ToList();

foreach (var row in summary)
    Console.WriteLine($"{row.Customer}: {row.Count} orders, {row.Total:C}");
// Ada: 2 orders, $100.00
// Alan: 1 orders, $20.00
// Grace: 1 orders, $10.00
```

`GroupBy` buckets orders per customer, `Select` projects a summary (into an **anonymous type**), and
`OrderByDescending` sorts by spend — a full report in one readable pipeline.

# Real World Analogy

LINQ is an **assembly line** for data. Raw items enter; each station transforms them — a filter station
(`Where`) removes rejects, a shaping station (`Select`) reforms them, a sorter (`OrderBy`) arranges
them, a counter (`Count`) tallies. Crucially, the line only runs when you press "go" (enumerate) — that's
deferred execution.

# Examples

## Example 1 — Basic: filter and transform

`numbers.Where(n => n > 0).Select(n => n * n)` keeps positives and squares them — two clear steps versus
a manual loop with an `if` and a temporary list.

**Why this works:** each operator does one job; chaining composes them.

## Example 2 — Real-world: dashboards and reports

Grouping sales by month and summing totals with `GroupBy` + `Sum` produces a report in a few lines. The
same LINQ shape works against a database through EF Core.

**Why this works:** LINQ expresses aggregation declaratively, and providers can translate it (e.g., to SQL).

## Example 3 — Pitfall: multiple enumeration

```csharp
var q = source.Where(Expensive);   // deferred
if (q.Any()) { foreach (var x in q) { /* ... */ } }  // runs the query TWICE
```

**Why this bites:** `Any()` and the `foreach` each execute the deferred query, doing the expensive work
twice. Call `ToList()` once and reuse the list.

# Common Mistakes

- **Assuming a query runs when defined.** Most LINQ is deferred; it runs on enumeration.
- **Enumerating a deferred query multiple times.** Materialize with `ToList()` if you'll use it more than once.
- **Using `First` on a possibly empty sequence.** It throws; use `FirstOrDefault` and check for `null`/default.
- **Confusing `Single` with `First`.** `Single` throws if there's more than one match.

# Best Practices

- Build **small, readable pipelines**; name intermediate queries when it helps.
- Use **`FirstOrDefault`/`SingleOrDefault`** and handle the empty case explicitly.
- **Materialize** (`ToList`/`ToArray`) when you enumerate more than once or want a snapshot.
- Prefer LINQ for clarity, but a plain loop is fine when it's genuinely simpler or hot-path performance matters.

# Summary

- **LINQ** queries collections declaratively via operators on **`IEnumerable<T>`**, in method or query syntax.
- Core operators: **`Where`**, **`Select`**, **`OrderBy`**, **`GroupBy`**, and aggregates (`Count`/`Sum`/…).
- Most LINQ is **deferred** — it runs when enumerated and re-runs each time.
- **Materialize** with `ToList`/`ToArray` to run once; avoid **multiple enumeration** of expensive queries.
- Choose `First`/`Single` (and their `…OrDefault` variants) based on how many matches you expect.

# Flash Cards

Q: What is LINQ and what does it operate on?
A: Language Integrated Query — a set of query operators (Where, Select, OrderBy, …) that work over IEnumerable<T> collections (and other providers like EF Core).

Q: What is deferred execution in LINQ?
A: Building a query doesn't run it; it executes when you enumerate the result (foreach, ToList, Count, First). It re-runs each time you enumerate.

Q: What's the difference between First and FirstOrDefault?
A: First returns the first match but throws if there are none; FirstOrDefault returns the type's default (e.g., null) when there are none.

Q: When would you use Single instead of First?
A: When exactly one match is expected — Single throws if there are zero or more than one, asserting uniqueness.

Q: What is the multiple-enumeration pitfall and how do you avoid it?
A: Enumerating a deferred query more than once re-executes it (e.g., Any() then foreach). Materialize once with ToList()/ToArray() and reuse.

Q: What does Select do versus Where?
A: Select projects/transforms each element into a new shape; Where filters, keeping only elements that match a predicate.

# Exercises

### Easy
Given a `List<int>`, use LINQ to get the even numbers, sorted descending, as a `List<int>`. Print them.

### Medium
Given a list of `record Product(string Name, string Category, decimal Price)`, use `GroupBy` to print
each category with its average price (formatted as currency).

### Challenging
Write a query that finds the top 3 most expensive products per category. (Hint: `GroupBy`, then within
each group `OrderByDescending(...).Take(3)` via `SelectMany`.) Then demonstrate deferred execution by
adding an item before you materialize and showing it appears.

# Further Reading

- .NET — *LINQ overview*: <https://learn.microsoft.com/dotnet/csharp/linq/>
- .NET — *Introduction to LINQ queries*: <https://learn.microsoft.com/dotnet/csharp/linq/get-started/introduction-to-linq-queries>
- .NET — *Standard query operators*: <https://learn.microsoft.com/dotnet/csharp/linq/standard-query-operators/>
- .NET — *Deferred vs immediate execution*: <https://learn.microsoft.com/dotnet/csharp/linq/standard-query-operators/classification-of-standard-query-operators-by-manner-of-execution>
- .NET — *`IEnumerable<T>`*: <https://learn.microsoft.com/dotnet/api/system.collections.generic.ienumerable-1>
