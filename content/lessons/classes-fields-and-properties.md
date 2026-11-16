---
slug: classes-fields-and-properties
title: "Classes, Fields, and Properties"
topic: collections-and-classes
kind: concept
summary: "Encapsulate internal state with private fields and expose controlled access via public properties."
tags:
  - classes
  - properties
  - encapsulation
  - fields
related:
  - constructors-and-initializers
  - static-members-and-classes
  - access-modifiers-and-scope
---

> **In one line:** Classes encapsulate object state, using private fields for data storage and public properties for controlled access.

## The idea

In object-oriented programming, a **class** is a blueprint for creating objects. Classes combine state (data) and behavior (methods) into a cohesive unit.

A foundational principle of good software design is **encapsulation**: hiding internal data details to prevent unauthorized modification and protect business invariants. In C#:
- **Fields**: Variables declared directly inside a class. By convention, fields should almost always be `private`.
- **Properties**: Expose controlled read and write access to fields via `get` and `set` accessors. Properties look like variables to callers, but they execute code like methods.
- **Auto-Implemented Properties**: A clean shorthand (`public string Name { get; set; }`) where the compiler synthesizes a private backing field automatically.
- **Init-Only Setters**: Using `init` instead of `set` allows property assignment only during object construction, creating immutable objects.

| Member Kind | Example | Access & Usage |
|---|---|---|
| **Private Field** | `private decimal _balance;` | Internal storage only; hidden from callers |
| **Auto-Property** | `public string Title { get; set; }` | Clean public read/write property |
| **Init Property** | `public int Id { get; init; }` | Read-only after initial object creation |
| **Computed Property** | `public bool IsOverdue => DueDate < DateTime.UtcNow;` | Dynamically calculated upon each read |

> **Tip:** In C# 14, the **`field` keyword** allows you to add validation logic to an auto-property without explicitly declaring a separate backing field (e.g. `set => field = value < 0 ? 0 : value;`).

## See it

Encapsulate business rules with properties and validation:

```csharp
public class BankAccount
{
    private decimal _balance;

    // Auto-property with init-only immutability
    public string AccountNumber { get; init; } = string.Empty;

    // Full property with business validation
    public decimal Balance
    {
        get => _balance;
        private set
        {
            if (value < 0)
                throw new InvalidOperationException("Balance cannot be negative.");
            _balance = value;
        }
    }

    public void Deposit(decimal amount) => Balance += amount;
}
```

External callers can inspect `Balance`, but only the class can mutate it, preventing invalid negative balances.

## Go deeper

Properties allow you to change internal implementation details without breaking binary compatibility for consumers. For example, you can begin with an auto-implemented property `public int Age { get; set; }`, and later change it to compute age dynamically from a `BirthDate` field. Callers continue reading `person.Age` without recompiling their code.

## Watch out

- Never make raw fields public; public fields prevent future validation, logging, and break binary contract stability.
- Do not perform slow operations (database calls or heavy computation) inside property get accessors; callers expect properties to be fast.

## Remember

- Classes bundle internal state and behavioral methods into encapsulated objects.
- Keep internal fields private and expose access through public properties.
- Use init-only properties to build immutable objects that cannot be mutated after creation.
