---
slug: variance-in-generics
title: "Covariance and Contravariance"
topic: generics-and-delegates
kind: concept
summary: "Preserve type assignment compatibility across generic interfaces using out (covariance) and in (contravariance)."
tags:
  - generics
  - covariance
  - contravariance
  - interfaces
related:
  - generic-classes-and-methods
  - generic-constraints-where
  - default-values-in-generics
---

> **In one line:** Variance allows generic interfaces and delegates to preserve assignment compatibility between base and derived types.

## The idea

Suppose `Dog` inherits from `Animal`. You might intuitively expect that a `List<Dog>` could be assigned to a variable of type `List<Animal>`. In C#, that assignment is forbidden! If it were allowed, you could execute `animals.Add(new Cat())`, corrupting the original dog list with a cat.

However, if you are only *reading* data from a collection, treating a sequence of dogs as a sequence of animals is 100% safe. This relationship is called **covariance**.

C# supports variance annotations on generic interfaces and delegates:
- **Covariance (`out T`)**: Enables you to assign a more derived type to a less derived reference. The type parameter can only be used as a **method return output** (e.g. `IEnumerable<out T>`).
- **Contravariance (`in T`)**: Enables you to assign a less derived type to a more derived reference. The type parameter can only be used as a **method input parameter** (e.g. `IComparer<in T>`).

| Variance Type | Keyword | Valid Positions for T | Example |
|---|---|---|---|
| **Covariant** | `out` | Return values (outputs only) | `IEnumerable<out T>`, `Func<out TResult>` |
| **Contravariant** | `in` | Parameters (inputs only) | `IComparable<in T>`, `Action<in T>` |
| **Invariant** | (none) | Both inputs and outputs | `IList<T>`, `Dictionary<K, V>` |

> **Note:** Variance applies **only to reference types**. A `List<int>` cannot be converted to `IEnumerable<object>` because value types require boxing.

## See it

Observe covariance in action with `IEnumerable<out T>`:

```csharp
public class Animal { public string Name { get; init; } = ""; }
public class Dog : Animal { public void Bark() => Console.WriteLine("Woof!"); }

List<Dog> dogs = [new() { Name = "Rover" }, new() { Name = "Buddy" }];

// Allowed because IEnumerable<out T> is COVARIANT (out)
IEnumerable<Animal> animals = dogs;

foreach (Animal a in animals)
{
    Console.WriteLine($"Animal: {a.Name}");
}
```

Because `IEnumerable<T>` only yields objects (outputs), assigning `IEnumerable<Dog>` to `IEnumerable<Animal>` is completely type-safe.

## Go deeper

Contravariance (`in`) works in reverse for inputs. If you have an `IComparer<Animal>` that compares animals by their name, it is safe to assign that comparer to a variable of type `IComparer<Dog>`. When the dog comparer compares two dogs, it passes them to the animal comparer, which safely inspects their inherited animal properties.

Generics and functional delegates form the cornerstone of modern reusable C# component design. By parameterizing algorithms across types without incurring boxing overhead, and passing behavioral logic cleanly through standard Action and Func delegates, applications achieve peak computational performance with minimal structural code duplication.

## Watch out

- Variance is only supported on interfaces and delegates; concrete classes and structs are always invariant.
- Variance does not work with value types; IEnumerable<int> cannot be assigned to IEnumerable<object>.

## Remember

- Covariance (out) allows derived types to be used where base types are expected (outputs).
- Contravariance (in) allows base types to be used where derived types are expected (inputs).
- Invariant collections (like List<T>) prevent state corruption by forbidding cross-assignment.
