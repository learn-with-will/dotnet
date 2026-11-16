---
slug: common-bcl-interfaces
title: "Standard BCL Interfaces"
topic: inheritance-and-interfaces
kind: api
summary: "Integrate with .NET runtime features through standard interfaces like IComparable, IEquatable, and IEnumerable."
tags:
  - interfaces
  - bcl
  - ienumerable
  - icomparable
related:
  - defining-and-implementing-interfaces
  - multiple-interface-implementation
  - dependency-abstraction-with-interfaces
---

> **In one line:** Implement standard BCL interfaces to integrate custom types with foreach loops, sorting, and equality engines.

## The idea

The .NET Base Class Library provides standard interfaces that connect your custom types directly into built-in language features and algorithms:

- **`IEnumerable<T>`**: Enables traversal using the `foreach` loop and powers the entire LINQ query ecosystem.
- **`IComparable<T>`**: Defines a natural sort order for your type, enabling automatic sorting via `Array.Sort()` and `List<T>.Sort()`.
- **`IEquatable<T>`**: Provides high-performance, strongly-typed equality checks, eliminating boxing in generic collections.
- **`IDisposable`**: Defines a deterministic cleanup method (`Dispose`) to release unmanaged resources with `using`.

| Interface | Method to Implement | Language / BCL Feature Enabled |
|---|---|---|
| `IEnumerable<T>` | `GetEnumerator()` | `foreach` loops, LINQ operators |
| `IComparable<T>` | `CompareTo(other)` | `List.Sort()`, `SortedDictionary` |
| `IEquatable<T>` | `Equals(other)` | `Dictionary.ContainsKey()`, no boxing |
| `IDisposable` | `Dispose()` | `using` statements and declarations |

> **Tip:** Whenever you build a type that serves as a dictionary key or needs custom sorting, implementing `IEquatable<T>` and `IComparable<T>` guarantees seamless collection integration.

## See it

Implement `IComparable<T>` to give a custom type automatic sorting support:

```csharp
public class Product : IComparable<Product>
{
    public required string Name { get; init; }
    public required decimal Price { get; init; }

    // Compare by price ascending
    public int CompareTo(Product? other)
    {
        if (other is null) return 1;
        return Price.CompareTo(other.Price);
    }
}

List<Product> catalog = [
    new() { Name = "Monitor", Price = 299m },
    new() { Name = "Mouse", Price = 25m },
    new() { Name = "Keyboard", Price = 75m }
];

catalog.Sort(); // Automatically uses IComparable<Product>!
Console.WriteLine($"Cheapest: {catalog[0].Name} ({catalog[0].Price:C})");
```

The standard BCL `Sort()` algorithm sorts the products by price without any custom delegates.

## Go deeper

When implementing `IComparable<T>`, you should return:
- A **negative number** if `this` precedes `other`.
- **Zero** if `this` equals `other`.
- A **positive number** if `this` follows `other`.
If you implement `IComparable<T>`, you should also implement `IEquatable<T>` and overload the `<`, `<=`, `>`, and `>=` operators for consistent developer ergonomics.

Object-oriented polymorphism and interface contracts establish flexible structural abstractions across enterprise systems. By adhering to clean inheritance principles and decoupling high-level services from concrete implementations, software architectures become resilient to changing business requirements and trivial to verify through automated unit testing pipelines.

## Watch out

- In CompareTo, always handle the case where other is null by returning 1 (non-null objects sort after null).
- Ensure CompareTo is transitive: if a > b and b > c, then a must be > c.

## Remember

- IEnumerable<T> enables foreach traversal and LINQ queries.
- IComparable<T> provides natural sorting order for lists and arrays.
- IEquatable<T> enables fast, allocation-free equality checks in generic collections.
