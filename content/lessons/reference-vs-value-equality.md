---
slug: reference-vs-value-equality
title: "Reference vs Value Equality"
topic: structs-records-patterns
kind: pitfall
summary: "Distinguish between identity comparison (ReferenceEquals) and contents comparison (Equals and ==)."
tags:
  - equality
  - reference-equals
  - gethashcode
  - pitfalls
related:
  - structs-and-value-semantics
  - records-and-value-equality
  - record-structs-and-with-expressions
---

> **In one line:** Understand the difference between reference equality (same memory address) and value equality (matching contents).

## The idea

A frequent source of critical bugs in C# is confusing **reference equality** with **value equality**.

1. **Reference Equality (Identity)**: Tests whether two references point to the exact same location in heap memory. Checked with `object.ReferenceEquals(a, b)`. By default, classes use reference equality for `==` and `Equals()`.
2. **Value Equality (Equivalence)**: Tests whether two separate objects contain the same data values. Standard for `int`, `string`, structs, and records.

If you create two instances of a standard class with identical fields, `a == b` evaluates to **`false`** because they reside at different memory addresses.

| Type | Default `==` Behavior | Default `Equals()` Behavior |
|---|---|---|
| **Class** | Reference equality (address) | Reference equality (address) |
| **String** | Value equality (characters) | Value equality (characters) |
| **Record** | Value equality (properties) | Value equality (properties) |
| **Struct** | Value equality (reflection/fields) | Value equality (all fields) |

> **Watch out:** If you override `Equals()`, you **must** also override `GetHashCode()`. If two objects evaluate as equal according to `Equals()`, their `GetHashCode()` method MUST return the exact same integer value. Failing to do so breaks `Dictionary` and `HashSet` lookups!

## See it

Observe the contrast between class equality and record equality:

```csharp
// Standard class uses reference equality
public class ClassPoint { public int X { get; init; } }

// Record uses value equality
public record RecordPoint(int X);

var c1 = new ClassPoint { X = 5 };
var c2 = new ClassPoint { X = 5 };
Console.WriteLine(c1 == c2); // False! (Different memory addresses)
Console.WriteLine(object.ReferenceEquals(c1, c2)); // False

var r1 = new RecordPoint(5);
var r2 = new RecordPoint(5);
Console.WriteLine(r1 == r2); // True! (Values match)
Console.WriteLine(object.ReferenceEquals(r1, r2)); // False (Separate objects, but equal values!)
```

Classes require manual overrides to achieve what records provide automatically.

## Go deeper

Struct equality without records uses `ValueType.Equals()`. Under the hood, `ValueType.Equals()` uses reflection to compare all fields one by one. If your struct contains reference-type fields or padding, this reflection causes noticeable performance slowdowns. Always implement `IEquatable<T>` on custom structs or use `readonly record struct` to generate fast, strongly-typed equality code.

Modern C# unifies high-performance memory efficiency with expressive data modeling through immutable records, stack-allocated structs, and pattern matching. By inspecting data shapes declaratively and preserving value semantics across architectural layers, developers eliminate defensive copying and ensure deterministic equality comparisons across distributed services.

## Watch out

- Two separate class instances with identical property values evaluate as not equal (== false) by default.
- Overriding Equals without overriding GetHashCode corrupts Dictionary and HashSet collections.

## Remember

- Reference equality checks if two variables point to the same memory address.
- Value equality checks if two objects have identical data contents.
- Records and strings provide value equality; standard classes use reference equality.
