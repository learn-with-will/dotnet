---
slug: null-conditional-navigation
title: "Null-Conditional Operators"
topic: nullability-and-async
kind: technique
summary: "Safely navigate object graphs and indexers with ?. and ?[], short-circuiting chains when encountering null."
tags:
  - null-conditional
  - short-circuit
  - navigation
  - syntax
related:
  - nullable-context-and-annotations
  - null-forgiving-and-null-coalescing
  - compiler-flow-analysis-attributes
---

> **In one line:** Navigate object chains and indexers safely using ?. and ?[], short-circuiting the entire chain to null if a link is null.

## The idea

Traversing object hierarchies in older C# required tedious defensive nested null checks: `if (order != null && order.Customer != null && order.Customer.Address != null)`.

The **null-conditional operator (`?.`)** and **null-conditional indexer (`?[]`)** solve this.
When you use `?.`:
- If the target on the left is null, evaluation **short-circuits immediately** and returns `null` for the entire chain.
- If the target is not null, member access proceeds normally.

| Expression | If Target is Null | If Target is Non-Null |
|---|---|---|
| `person?.Address?.City` | Evaluates to `null` | Evaluates to city string |
| `users?[0]?.Name` | Evaluates to `null` | Evaluates to first user's name |
| `OnCompleted?.Invoke()` | Does nothing (no-op) | Invokes event delegate |

> **Tip:** Combine `?.` with the null-coalescing operator `??` to safely traverse a path and provide a default fallback in a single line: `order?.Customer?.Email ?? "no-email@domain.com"`.

## See it

Navigate complex object graphs safely with `?.` and `?[]`:

```csharp
public record Company(string Name, Employee[]? Staff);
public record Employee(string Name, string? Department);

Company? company = new("Acme Corp", [
    new("Alice", "Engineering"),
    new("Bob", null)
]);

// Safe navigation through nullable array and property
string? dept = company?.Staff?[0]?.Department;
Console.WriteLine($"Alice's Dept: {dept ?? "Unassigned"}"); // "Engineering"

Company? emptyCompany = null;
// Entire chain short-circuits safely to null:
string? missingDept = emptyCompany?.Staff?[0]?.Department;
Console.WriteLine($"Missing: {missingDept ?? "None"}"); // "None"
```

No `NullReferenceException` is thrown even though `emptyCompany` is null.

## Go deeper

In **C# 14**, null-conditional assignment allows using `?.` and `?[]` on the left side of an assignment:
`customer?.Address.City = "Seattle";`. If `customer` is non-null, the assignment occurs; if `customer` is null, the entire statement short-circuits harmlessly without evaluating the right-hand expression!

Static null safety and non-blocking asynchronous programming ensure modern .NET applications remain responsive and resilient against runtime crashes. By eliminating null pointer ambiguities at compile time and yielding thread pool threads during in-flight I/O operations, systems achieve massive concurrent throughput while maintaining clear, linear code readability.

Static null safety and non-blocking asynchronous programming ensure modern .NET applications remain responsive and resilient against runtime crashes. By eliminating null pointer ambiguities at compile time and yielding thread pool threads during in-flight I/O operations, systems achieve massive concurrent throughput while maintaining clear, linear code readability.

## Watch out

- Calling a value-type property through ?. returns a Nullable<T> (e.g. text?.Length returns int?, not int).
- Remember that ?. short-circuits the immediate chain, but not arguments inside nested method calls.

## Remember

- ?. and ?[] safely navigate object chains, short-circuiting to null on null targets.
- Combine ?. with ?? to traverse hierarchies and supply fallback defaults.
- Use ?.Invoke() for thread-safe delegate and event invocations.
