---
slug: generic-constraints-where
title: "Generic Constraints with Where"
topic: generics-and-delegates
kind: technique
summary: "Enforce required capabilities on generic type arguments using where class, struct, new(), and interface clauses."
tags:
  - generics
  - constraints
  - where
  - contracts
related:
  - generic-classes-and-methods
  - default-values-in-generics
  - variance-in-generics
---

> **In one line:** Use where clauses to restrict generic type parameters to classes, structs, constructors, or specific interfaces.

## The idea

Inside an unconstrained generic class or method, the compiler only allows you to invoke members defined on `System.Object` (`ToString`, `Equals`, etc.) because `T` could be literally any type.

To call domain methods or instantiate new objects of type `T`, you apply **generic constraints** using the **`where`** keyword. Constraints declare the prerequisite capabilities that any type argument must satisfy.

| Constraint | Syntax | Meaning |
|---|---|---|
| **Class** | `where T : class` | `T` must be a reference type |
| **Struct** | `where T : struct` | `T` must be a non-nullable value type |
| **Constructor** | `where T : new()` | `T` must have a public parameterless constructor |
| **Interface** | `where T : IComparable<T>` | `T` must implement the specified interface |
| **Base Class** | `where T : EntityBase` | `T` must inherit from the base class |
| **Not Null** | `where T : notnull` | `T` cannot be a nullable type |

> **Tip:** You can combine multiple constraints on a single type parameter: `where T : class, IEntity, new()`. If present, `class` or `struct` must appear first, and `new()` must appear last.

## See it

Enforce constraints to build a generic repository factory:

```csharp
public interface IEntity
{
    int Id { get; }
}

// Constrain T to reference types that implement IEntity and have a parameterless constructor
public class EntityStore<T> where T : class, IEntity, new()
{
    private readonly Dictionary<int, T> _store = [];

    public T CreateAndRegister(int id)
    {
        // Allowed because of new() constraint:
        T entity = new();

        // Allowed because of IEntity constraint:
        _store[id] = entity;
        return entity;
    }
}
```

The compiler permits `new()` and property access on `T` because of the strict `where` constraints.

## Go deeper

Modern C# supports **generic math** via the `INumber<T>` interface and static abstract interface members. By constraining a type parameter with `where T : INumber<T>`, you can write generic algorithms that use standard mathematical operators (`+`, `-`, `*`, `/`) across numeric types like `int`, `double`, and `decimal` without duplication!

## Watch out

- The new() constraint only verifies the existence of a parameterless constructor; it cannot enforce constructors with arguments.
- Remember that struct implies not null; you cannot combine struct and notnull or class and struct.

## Remember

- The where keyword constrains generic type parameters to specific capabilities.
- Use where T : class or struct to differentiate reference and value types.
- Use where T : new() to allow instantiating objects of type T via new T().
