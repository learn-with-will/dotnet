---
slug: generics-and-constraints
title: "Generics, constraints and variance"
topic: generics-and-delegates
kind: concept
summary: "Write type-safe reusable classes and methods with generics, restrict type arguments with where, handle default(T), and understand out/in variance."
goal: "Build generic C# types and methods with where constraints, safe default(T) returns, and covariant out or contravariant in interfaces."
requires: [pattern-matching-guide]
aliases: [generic-classes-and-methods, generic-constraints-where, default-values-in-generics, variance-in-generics]
api: ["where T :", "default", "out T / in T"]
tags: [generics, constraints, variance, types]
related: [delegates-and-lambdas, linq-filtering-and-projection]
---
## Why you need it

> **Key idea:** **Generics** let you write one strongly typed class or method that works safely across `Drink`, `Pastry`, or `string` without boxing or casts.

Corner Café needs a `MenuBox<T>` container and a `MaxByPrice<T>` helper that work for both drinks and pastries without duplicating code or losing compile-time type checks.

## Generic classes, constraints, and `default`

> **Generics:** types and methods parameterized by one or more type placeholders (`<T>`) supplied when the caller uses them.

Add a **`where`** constraint (`where T : IPriceable`) whenever your generic code needs properties or methods from `T`. Use `default` (which returns `null` for reference types and `0`/zeroed struct for value types) when an item is missing:

```csharp
// Program.cs
var drinks = new MenuBox<Drink>();
drinks.Add(new Drink("Espresso", 3.00m));
drinks.Add(new Drink("Latte", 4.50m));
Console.WriteLine($"First: {drinks.FirstOrDefault()?.Name ?? "none"}");

static T MaxByPrice<T>(T a, T b) where T : IPriceable
    => a.Price >= b.Price ? a : b;

Console.WriteLine($"Pricier: {MaxByPrice(drinks.Items[0], drinks.Items[1]).Name}");

IReadOnlyBox<MenuItem> baseView = new ReadOnlyBox<Drink>(new Drink("Mocha", 5.25m));
Console.WriteLine($"Covariant read: {baseView.Item.Name}");
```

```csharp
// Models.cs
interface IPriceable { decimal Price { get; } }
record MenuItem(string Name, decimal Price) : IPriceable;
record Drink(string Name, decimal Price) : MenuItem(Name, Price);

interface IReadOnlyBox<out T> { T Item { get; } }
class ReadOnlyBox<T>(T item) : IReadOnlyBox<T> { public T Item { get; } = item; }

class MenuBox<T>
{
    public List<T> Items { get; } = [];
    public void Add(T item) => Items.Add(item);
    public T? FirstOrDefault() => Items.Count > 0 ? Items[0] : default;
}
```

**Result:**

```text
First: Espresso
Pricier: Latte
Covariant read: Mocha
```

## Covariance (`out T`) and contravariance (`in T`)

> **Covariance (`out T`):** allows a read-only generic interface like `IEnumerable<Drink>` or `IReadOnlyBox<Drink>` to be used where `IReadOnlyBox<MenuItem>` is expected.

| Variance | Modifier | Direction | Valid position |
|---|---|---|---|
| **Invariant** | `T` (none) | Exact match (`List<Drink>` ≠ `List<MenuItem>`) | Input and output |
| **Covariant** | `out T` | Derived → Base (`IReadOnlyBox<Drink>` → `IReadOnlyBox<MenuItem>`) | Return / output only |
| **Contravariant** | `in T` | Base → Derived (`Action<MenuItem>` → `Action<Drink>`) | Parameter / input only |

> **You might think:** If `Drink` inherits from `MenuItem`, then `List<Drink>` can be passed to a parameter expecting `List<MenuItem>`.
>
> **Actually:** `List<T>` is **invariant**—otherwise someone could call `.Add(new Pastry(...))` on your `List<Drink>`! Use `IEnumerable<MenuItem>` or `IReadOnlyList<MenuItem>` (`out T`) for read-only views.

## Common mistakes

- **Passing a type that fails a `where` constraint.** Calling `MaxByPrice(new object(), new object())` fails with `error CS0311: The type 'object' cannot be used as type parameter 'T'...`. Implement the required interface or relax the constraint.
- **Returning `null` instead of `default` in an unconstrained generic method.** If `T` might be a value type like `int`, `return null;` fails to compile (`CS0403`). Use `return default;` with `T?`.
- **Trying to put `out T` on a mutable `Add(T item)` parameter.** The compiler rejects `out T` in input positions because callers could pass an incompatible subtype.

## Recap

- Generics (`<T>`) eliminate duplicate boilerplate and runtime casts while preserving static type safety.
- Add `where T : ...` constraints (such as `IPriceable`, `class`, or `new()`) to access capabilities on `T`.
- Return `default` (with `T?`) when an unconstrained generic method has no value to return.
- Use `out T` (covariance) for output-only interfaces like `IReadOnlyList<T>` and `in T` (contravariance) for input-only interfaces like `IComparer<T>`.

**You now know how generics, constraints, and variance work.** Next, lesson 10.2 passes behavior as values using delegates, `Action`, `Func`, and lambda closures.
