---
slug: abstract-and-sealed
title: "Abstract and sealed classes"
topic: inheritance-and-interfaces
kind: concept
summary: "Define incomplete base templates with abstract classes and prevent unintended subclassing with sealed classes."
goal: "Design template base types using abstract members and protect invariants or unlock JIT devirtualization with sealed."
requires: [inheritance-and-polymorphism-guide]
aliases: [abstract-classes-and-members, sealed-classes-and-methods]
api: ["abstract", "sealed"]
tags: [abstract, sealed, inheritance, oop]
related: [inheritance-and-polymorphism-guide, interfaces-and-contracts]
---
## Why you need it

> **Key idea:** **`abstract`** forces subclasses to supply missing pieces, while **`sealed`** forbids further inheritance.

At Corner Café, a generic `RewardRule` makes no sense on its own because every rule applies a different discount formula. Meanwhile, `FlatDiscount` and `PercentDiscount` are finished rules that nobody should subclass further.

## Base templates with `abstract`

> **Abstract class:** a class marked `abstract` that cannot be instantiated directly and serves as a base for concrete subclasses.

Inside an `abstract` class, `abstract` methods or properties have no body and *must* be implemented with `override` in every non-abstract derived class. Regular methods and constructors can still live in the abstract class to share logic.

```csharp
// Rewards.cs
RewardRule[] rules = [new FlatDiscount(1.00m), new PercentDiscount(10)];
foreach (var r in rules)
{
    Console.WriteLine($"{r.Label}: $10.00 -> ${r.Apply(10.00m):F2}");
}

abstract class RewardRule(string label)
{
    public string Label { get; } = label;
    public abstract decimal Apply(decimal subtotal);
}

sealed class FlatDiscount(decimal amount) : RewardRule($"-${amount:F2}")
{
    public override decimal Apply(decimal subtotal) => Math.Max(0m, subtotal - amount);
}

sealed class PercentDiscount(int percent) : RewardRule($"{percent}% off")
{
    public override decimal Apply(decimal subtotal) => subtotal * (1m - percent / 100m);
}
```

**Result:**

```text
-$1.00: $10.00 -> $9.00
10% off: $10.00 -> $9.00
```

## Locking down types with `sealed`

> **Sealed class:** a class marked `sealed` that no other class can inherit from.

Marking concrete leaf classes `sealed` communicates clear design intent and lets the .NET JIT compiler devirtualize method calls for faster dispatch. You can also mark a single `override` method `sealed override` to stop subclasses further down from changing it again.

> **You might think:** Marking classes `sealed` is only useful in commercial frameworks to hide code.
>
> **Actually:** Sealing leaf classes prevents accidental inheritance bugs and allows the CLR JIT to optimize virtual calls directly.

## Common mistakes

- **Trying to instantiate an `abstract` class.** Writing `new RewardRule("x")` fails with `error CS0144: Cannot create an instance of the abstract type or interface 'RewardRule'`. Instantiate a concrete subclass.
- **Inheriting from a `sealed` class.** Writing `class Sub : FlatDiscount` fails with `error CS0509: 'Sub': cannot derive from sealed type 'FlatDiscount'`. Compose instead of inheriting.
- **Giving an `abstract` method a body.** Abstract members end with `;`; if you need a default implementation, mark the method `virtual` instead.

## Recap

- `abstract` classes define shared state plus mandatory `abstract` members that subclasses must `override`.
- Callers cannot instantiate an `abstract` class directly with `new`.
- `sealed` blocks subclassing on finished types and enables JIT devirtualization.
- Choose `virtual` when a base method has a sensible default, and `abstract` when every subclass must provide its own logic.

**You now know when to mark classes `abstract` or `sealed`.** Next, lesson 8.3 defines flexible capabilities with interfaces and common BCL contracts.
