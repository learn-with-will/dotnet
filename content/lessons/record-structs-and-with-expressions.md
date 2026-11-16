---
slug: record-structs-and-with-expressions
title: "Record Structs and With Expressions"
topic: structs-records-patterns
kind: technique
summary: "Combine value type efficiency with non-destructive mutation using record structs and with expressions."
tags:
  - record-struct
  - with-expression
  - immutability
  - mutation
related:
  - structs-and-value-semantics
  - records-and-value-equality
  - reference-vs-value-equality
---

> **In one line:** Use record struct for value-type records, and use with expressions to create modified copies immutably.

## The idea

C# allows you to combine the value-type performance of a `struct` with the synthesized ergonomics of a record using **`record struct`**.
- **`record class`** (or `record`): A reference type on the heap with value equality.
- **`record struct`**: A value type allocated on the stack with value equality.

When working with immutable data models (both record classes and record structs), you often need to alter one property while keeping all other fields unchanged. C# provides the **`with` expression** for **non-destructive mutation**: it clones the original record and applies specified property modifications to the copy in a single step.

| Construct | Memory Location | Non-Destructive Mutation |
|---|---|---|
| `record class` | Managed Heap (reference type) | `original with { Status = "Active" }` |
| `record struct` | Thread Stack / Inline (value type) | `original with { X = 10 }` |
| `readonly record struct` | Value type, strictly immutable | `original with { ... }` |

> **Tip:** Always prefer `readonly record struct` when creating value-type records to guarantee that properties cannot be mutated after creation.

## See it

Perform non-destructive mutation using the `with` expression:

```csharp
// Readonly record struct: lightweight, immutable value type
public readonly record struct Dimensions(double Width, double Height, double Depth);

var standardBox = new Dimensions(10, 20, 30);

// with expression creates an updated copy without mutating standardBox
var tallBox = standardBox with { Height = 45 };

Console.WriteLine($"Standard: {standardBox}"); // Height is still 20
Console.WriteLine($"Tall Box: {tallBox}");         // Height is 45
```

The `with` expression preserves immutability while making updates simple.

## Go deeper

The compiler generates a hidden "clone constructor" to execute `with` expressions on record classes. The clone constructor copies all private backing fields into the new instance, and then applies the assignments in the `with` block. This ensures that any private state, collections, or cached values are copied faithfully without exposing internal setters to external callers.

Modern C# unifies high-performance memory efficiency with expressive data modeling through immutable records, stack-allocated structs, and pattern matching. By inspecting data shapes declaratively and preserving value semantics across architectural layers, developers eliminate defensive copying and ensure deterministic equality comparisons across distributed services.

Modern C# unifies high-performance memory efficiency with expressive data modeling through immutable records, stack-allocated structs, and pattern matching. By inspecting data shapes declaratively and preserving value semantics across architectural layers, developers eliminate defensive copying and ensure deterministic equality comparisons across distributed services.

## Watch out

- record struct (without readonly) creates mutable properties by default; use readonly record struct for immutability.
- The with expression performs a shallow copy; if a record holds a reference to a mutable List, both records share the same list.

## Remember

- record struct combines struct value allocation with record value equality.
- Use readonly record struct for high-performance immutable value types.
- The with expression performs non-destructive mutation, cloning an object with specified updates.
