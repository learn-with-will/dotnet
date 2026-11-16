---
slug: generic-classes-and-methods
title: "Generic Classes and Methods"
topic: generics-and-delegates
kind: concept
summary: "Write reusable algorithms and data structures parameterized by type without boxing or downcasting."
tags:
  - generics
  - type-parameters
  - type-safety
  - boxing
related:
  - generic-constraints-where
  - default-values-in-generics
  - variance-in-generics
---

> **In one line:** Generics introduce type parameters, enabling algorithms and collections to work with any type safely without boxing.

## The idea

Before generics were introduced, building reusable data structures required working with the root type `System.Object`. This had two critical drawbacks:
1. **Loss of Type Safety**: You could accidentally insert an `int` into a list of strings, and errors were only discovered at run time via `InvalidCastException`.
2. **Performance Penalty (Boxing)**: Storing value types (like `int` or `DateTime`) in an `object` container forced the CLR to allocate heap wrappers, degrading memory and GC throughput.

**Generics** solve both problems by allowing classes, structs, interfaces, and methods to declare **type parameters** (conventionally named `T`, `TKey`, `TValue`). The caller provides the concrete **type argument** at compile time.

| Approach | Type Safety | Memory / Performance | Example |
|---|---|---|---|
| **Non-Generic (`ArrayList`)** | None (casts from `object`) | Boxing overhead for value types | `list.Add((object)42);` |
| **Generic (`List<T>`)** | 100% compile-time verified | Zero boxing; specialized native code | `list.Add(42);` |

> **Tip:** The CLR JIT generates specialized, optimized native machine code for every unique value type argument (e.g. `List<int>` and `List<double>` share no code), while sharing native code across all reference types (`List<string>`, `List<Customer>`).

## See it

Implement a reusable generic cache container:

```csharp
// Generic class with type parameter T
public class CacheItem<T>(T value, TimeSpan duration)
{
    public T Value { get; } = value;
    public DateTime ExpiresAt { get; } = DateTime.UtcNow.Add(duration);
    public bool IsExpired => DateTime.UtcNow > ExpiresAt;
}

// Concrete instantiation specifying type arguments
var stringCache = new CacheItem<string>("session_token_xyz", TimeSpan.FromMinutes(15));
var intCache = new CacheItem<int>(404, TimeSpan.FromMinutes(5));

Console.WriteLine($"Cached string: {stringCache.Value.ToUpper()}");
Console.WriteLine($"Cached int: {intCache.Value + 1}");
```

The compiler guarantees that `stringCache.Value` is known to be a string, enabling string methods without casting.

## Go deeper

Methods can also be generic independently of their containing class: `public T Max<T>(T a, T b)`. When invoking a generic method, the compiler can frequently infer the type argument automatically from the parameters (`Max(10, 20)`), so you do not need to write the explicit type syntax `Max<int>(10, 20)`.

Generics and functional delegates form the cornerstone of modern reusable C# component design. By parameterizing algorithms across types without incurring boxing overhead, and passing behavioral logic cleanly through standard Action and Func delegates, applications achieve peak computational performance with minimal structural code duplication.

## Watch out

- Do not use old non-generic collections like ArrayList, Hashtable, or Queue; always use System.Collections.Generic.
- Inside an unconstrained generic class, you can only call methods defined on System.Object on variables of type T.

## Remember

- Generics provide complete compile-time type safety with zero runtime casting.
- Generics eliminate boxing and unboxing penalties when storing value types.
- Type parameters (T) are replaced with concrete type arguments at compile and JIT time.
