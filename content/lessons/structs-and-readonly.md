---
slug: structs-and-readonly
title: "Structs and value semantics"
topic: data-modeling-and-patterns
kind: concept
summary: "Model small immutable value objects with readonly struct and understand reference versus value equality in C#."
goal: "Choose between readonly struct and class, implement typed value equality, and avoid mutable struct surprises."
requires: [interfaces-and-contracts]
aliases: [structs-and-value-semantics, reference-vs-value-equality]
api: ["struct", "readonly struct", "ReferenceEquals"]
tags: [structs, equality, value-types, memory]
related: [value-and-reference-types, records-and-with]
---
## Why you need it

> **Key idea:** A **`readonly struct`** models small value objects (such as a `Money` amount) that copy by value and compare by contents.

Corner Café frequently passes small pairs like `(4.75m, "USD")` or `(10, 20)` coordinates around. Creating a mutable `class` for tiny values adds unnecessary reference aliasing and pointer-based equality checks.

## `readonly struct` and value semantics

> **Struct:** a user-defined value type (`struct`) whose variables copy their full data on assignment rather than sharing a reference.

Always mark new structs `readonly struct` when they represent immutable values. A mutable struct copied into a property or `foreach` loop creates subtle bugs where edits affect only a temporary copy.

| Comparison | `class` (default) | `struct` |
|---|---|---|
| `Equals(other)` | Reference identity (same instance) | Field-by-field value comparison |
| `a == b` | Reference identity by default | Not defined unless overloaded (or `record struct`) |
| `ReferenceEquals(a, b)` | `true` only if same instance | Always `false` (each value boxes separately) |

```csharp
// MoneyDemo.cs
var p1 = new Money(4.75m, "USD");
var p2 = p1;
Console.WriteLine($"Value equal: {p1.Equals(p2)}, Amount: ${p1.Amount:F2} {p1.Currency}");

var c1 = new OrderLabel("Latte");
var c2 = new OrderLabel("Latte");
Console.WriteLine($"Class == (reference): {c1 == c2}, Same ref: {ReferenceEquals(c1, c2)}");

readonly struct Money(decimal amount, string currency)
{
    public decimal Amount { get; } = amount;
    public string Currency { get; } = currency;
}

class OrderLabel(string name) { public string Name { get; } = name; }
```

**Result:**

```text
Value equal: True, Amount: $4.75 USD
Class == (reference): False, Same ref: False
```

> **You might think:** Plain structs support `p1 == p2` out of the box just like `int`.
>
> **Actually:** A plain `struct` does **not** define `==` unless you overload it or declare a `record struct` (covered in lesson 9.2). Use `.Equals()` or a `readonly record struct` instead.

## When to prefer a `struct` over a `class`

Keep structs small (typically ≤ 16–24 bytes), immutable (`readonly struct`), and free of inheritance needs. For larger domain entities with identity, lifecycle, or inheritance, use a `class` or `record class`.

## Common mistakes

- **Using `==` on a plain `struct`.** Writing `p1 == p2` on `readonly struct Money` fails with `error CS0019: Operator '==' cannot be applied to operands of type 'Money' and 'Money'`. Use `readonly record struct` when you want `==`.
- **Creating mutable structs.** Mutating a `struct` stored inside a `List<T>` or property silently edits a copy instead of the stored item. Mark value types `readonly`.
- **Using `ReferenceEquals` on value types.** Calling `ReferenceEquals(p1, p1)` boxes `p1` twice and always returns `false`.

## Recap

- A `struct` is a value type that copies its fields on assignment and compares fields in `.Equals()`.
- Prefer `readonly struct` so copied values cannot drift or trigger hidden defensive copies.
- Classes default to reference equality (`c1 == c2` is false for two separate instances with the same text).
- Reach for `record` and `record struct` (next lesson) when you want built-in `==`, `ToString()`, and `with` expressions.

**You now know how `struct` and reference versus value equality work.** Next, lesson 9.2 introduces C# `record` and `record struct` types.
