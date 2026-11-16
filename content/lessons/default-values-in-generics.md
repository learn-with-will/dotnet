---
slug: default-values-in-generics
title: "Default Values in Generic Code"
topic: generics-and-delegates
kind: technique
summary: "Produce the natural empty or null state of an unknown type parameter using the default operator."
tags:
  - generics
  - default
  - type-parameters
  - initialization
related:
  - generic-classes-and-methods
  - generic-constraints-where
  - variance-in-generics
---

> **In one line:** Use the default operator or default literal to produce the natural zero or null state of any generic type.

## The idea

When writing generic methods or collections, you often need to initialize a variable of type `T` or return a fallback when an item is not found (like in `FirstOrDefault()`).

However, you cannot write `return null;` because `T` might be an `int` (where null is illegal). You also cannot write `return 0;` because `T` might be a `string`.

To solve this, C# provides the **`default`** operator and literal:
- For **reference types** (classes, strings, interfaces): `default` evaluates to **`null`**.
- For **numeric value types** (`int`, `double`, `decimal`): `default` evaluates to **`0`**.
- For **boolean value types**: `default` evaluates to **`false`**.
- For **structs**: `default` produces a struct with all internal fields initialized to their respective zero or null defaults.

| Type Argument (`T`) | Evaluated `default(T)` |
|---|---|
| `string` / `object` / `Customer` | `null` |
| `int` / `long` / `byte` | `0` |
| `bool` | `false` |
| `DateTime` | `0001-01-01 00:00:00` |

> **Tip:** In modern C#, you can write the standalone literal `default` instead of `default(T)` whenever the target type can be inferred by the compiler.

## See it

Implement a safe lookup method that returns the default value when an item is not found:

```csharp
public static class CollectionExtensions
{
    // Returns the matching element or the natural default for type T
    public static T? FindOrDefault<T>(IEnumerable<T> source, Func<T, bool> predicate)
    {
        foreach (T item in source)
        {
            if (predicate(item))
            {
                return item;
            }
        }

        // Returns null for reference types, 0 for numeric types
        return default;
    }
}

string[] names = ["Alice", "Bob"];
int[] numbers = [10, 20, 30];

string? foundName = CollectionExtensions.FindOrDefault(names, n => n.StartsWith("Z")); // Returns null
int foundNum = CollectionExtensions.FindOrDefault(numbers, n => n > 100);             // Returns 0
Console.WriteLine($"Name: '{foundName}', Num: {foundNum}");
```

The `default` literal evaluates safely according to whatever type argument `T` represents.

## Go deeper

With nullable reference types enabled, `default(T)` on an unconstrained type parameter produces a `T?`. The compiler understands that if `T` is `string`, the result is `string?` (which can be null), and if `T` is `int`, the result is `int` (which evaluates to 0). This allows generic algorithms to remain null-safe across both value and reference types.

## Watch out

- Do not assume default(T) is null; for value types like int or DateTime, default is a non-null zero value.
- When checking if a generic item matched, testing item == default can be misleading if 0 or false was a legitimate search result.

## Remember

- default evaluates to null for reference types and zero-initialized bytes for value types.
- Modern C# allows the concise default literal instead of verbose default(T).
- Use default when returning fallback results from generic search algorithms.
