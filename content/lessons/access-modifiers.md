---
slug: access-modifiers
title: "Access modifiers and encapsulation"
topic: classes-and-oop
kind: concept
summary: "Hide internal state with private, expose safe contracts with public, scope helpers with internal or file, and enforce encapsulation."
goal: "Choose between public, private, internal, protected, and file access modifiers to protect class invariants."
requires: [constructors-and-static]
aliases: [access-modifiers-and-scope]
api: ["public", "private", "internal"]
tags: [encapsulation, access-modifiers, oop, scope]
related: [classes-and-properties, inheritance-and-polymorphism-guide]
---
## Why you need it

> **Key idea:** **Encapsulation** hides internal data so callers can only change an object through safe, validated methods.

Imagine Corner Café's `CashRegister` letting any line of code write `till._balance = -500m;`. One bug anywhere in the app could corrupt the day's cash total.

By making `_balance` `private` and exposing `AddSale(decimal amount)`, `CashRegister` guarantees the balance only changes through checked rules.

## C# access modifiers at a glance

> **Encapsulation:** bundling data with the methods that protect it while hiding raw internal fields from outside code.

| Modifier | Who can see it | Typical use |
|---|---|---|
| `public` | Any code in any assembly | Public APIs, methods, properties |
| `private` | Only the enclosing type | Backing fields like `_balance`, internal helpers |
| `internal` | Any code in the same project (assembly) | Helpers shared across files in one app |
| `protected` | The class and its subclasses | Hooks meant for inheritance |
| `file` | Only the current `.cs` source file (C# 11+) | Small file-local helper types |

```csharp
// CashRegister.cs
var till = new CashRegister();
till.AddSale(4.75m);
till.AddSale(3.00m);
Console.WriteLine($"Register total: ${till.Balance:F2}");

class CashRegister
{
    private decimal _balance;
    public decimal Balance => _balance;

    public void AddSale(decimal amount)
    {
        if (amount <= 0m) throw new ArgumentOutOfRangeException(nameof(amount));
        _balance += amount;
    }
}
```

**Result:**

```text
Register total: $7.75
```

> **You might think:** Leaving an access modifier off a `class` makes it `public` everywhere.
>
> **Actually:** Top-level types without a modifier default to `internal` (visible only inside the same project), and members inside a class default to `private`. Write `public` explicitly when other projects need access.

## Choosing the narrowest visibility

Start with the strictest modifier that works:

- Keep fields `private` (or use `{ get; private set; }` / C# 14 `field` properties).
- Mark helper classes shared within one project `internal`, or `file` when only one `.cs` file uses them.
- Expose `public` methods and properties for the clean operations callers actually need.

## Common mistakes

- **Accessing a `private` field from outside the class.** Writing `till._balance = 999m;` fails with `error CS0122: 'CashRegister._balance' is inaccessible due to its protection level`. Call `till.AddSale(...)` instead.
- **Making mutable fields `public`.** A `public decimal Balance;` field lets callers bypass validation rules. Expose a read-only property or validated setter instead.
- **Forgetting `public` on library classes.** A class without `public` defaults to `internal`, so a separate test project cannot reference it until you add `public`.

## Recap

- Encapsulation keeps raw state `private` and exposes validated operations via `public` methods or properties.
- Top-level types default to `internal`; members inside a class or struct default to `private`.
- Use `internal` for project-only helpers, `file` for single-file helpers, and `protected` for subclass hooks.
- Always pick the narrowest visibility that keeps your public contract clean.

**You have finished Track 1 (Foundations)!** Next, Track 2 (Building real programs) opens with Chapter 8 on inheritance, polymorphism, and interface contracts.
