---
slug: structs-and-value-semantics
title: "Structs and Value Semantics"
topic: structs-records-patterns
kind: concept
summary: "Model small, lightweight data types with value-copy semantics and zero heap allocation overhead."
tags:
  - struct
  - value-types
  - performance
  - memory
related:
  - records-and-value-equality
  - record-structs-and-with-expressions
  - reference-vs-value-equality
---

> **In one line:** Structs are user-defined value types that copy by value and avoid garbage collector heap allocation.

## The idea

While `class` defines a reference type, the **`struct`** keyword defines a user-created **value type**.

When you declare a struct, assigning it to another variable copies all of its data fields. When a struct is declared as a local variable inside a method, it is allocated directly inline on the thread stack. When the method exits, the memory is instantly reclaimed without involving the Garbage Collector.

Microsoft guidelines recommend using a `struct` when **all** of the following criteria are met:
1. It logically represents a single discrete value (like a `Point`, `Color`, `Vector2`, or `DateTime`).
2. Its instance size is small (typically **16 bytes or fewer**).
3. It is **immutable** (fields do not change after creation).
4. It will not require frequent boxing into `object`.

| Trait | Class | Struct |
|---|---|---|
| **Type Category** | Reference type | Value type |
| **Allocation** | Managed Heap | Stack or inline inside containing type |
| **Assignment** | Copies memory reference | Copies all fields (full byte copy) |
| **Inheritance** | Supports class inheritance | Cannot inherit or be inherited from |

> **Tip:** Mark structs as **`readonly struct`** to enforce immutability at compile time and enable the compiler to eliminate defensive copy operations.

## See it

Declare and manipulate a lightweight immutable struct:

```csharp
// Readonly struct: guaranteed immutable value type
public readonly struct GeoPoint(double latitude, double longitude)
{
    public double Latitude { get; } = latitude;
    public double Longitude { get; } = longitude;

    public override string ToString() => $"({Latitude}, {Longitude})";
}

GeoPoint p1 = new(37.7749, -122.4194);
GeoPoint p2 = p1; // Full value copy!

Console.WriteLine($"p1: {p1}");
Console.WriteLine($"p2: {p2}");
```

Because `GeoPoint` is a struct, `p1` and `p2` are completely independent value copies.

## Go deeper

If a struct is large (e.g. 100 bytes), passing it as a method parameter copies all 100 bytes onto the stack for every single call, which is significantly slower than passing an 8-byte reference pointer. To prevent expensive copy operations while retaining value semantics, pass structs using the **`in`** parameter modifier or use `ref struct` (which is restricted to the stack and cannot be boxed).

## Watch out

- Avoid mutable structs; mutating a copy of a struct leaves the original unchanged, leading to confusing bugs.
- Do not create large structs (> 16 bytes) unless passing them exclusively by reference with in or ref.

## Remember

- struct defines a value type with copy-by-value semantics.
- Structs avoid heap allocation and Garbage Collector overhead when used as local variables.
- Prefer readonly struct for small, immutable, discrete data models.
