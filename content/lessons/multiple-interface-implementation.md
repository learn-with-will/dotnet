---
slug: multiple-interface-implementation
title: "Implementing Multiple Interfaces"
topic: inheritance-and-interfaces
kind: technique
summary: "Overcome single inheritance limitations by composing multiple interface contracts on a single type."
tags:
  - interfaces
  - composition
  - polymorphism
  - oop
related:
  - defining-and-implementing-interfaces
  - common-bcl-interfaces
  - dependency-abstraction-with-interfaces
---

> **In one line:** A class can implement multiple interfaces, combining distinct behavioral capabilities without multiple class inheritance.

## The idea

Because C# allows a class to inherit from only one base class, developers cannot model objects that need multiple unrelated roles using class inheritance alone. For example, a `SmartDevice` class might need to be printable, serializable, and disposable.

To solve this, C# allows any class or struct to implement **as many interfaces as needed**. This enables composition-based architecture, where capabilities are grouped into small, focused interface contracts (adhering to the Interface Segregation Principle).

| Base Class vs Interfaces | Syntax | Rules |
|---|---|---|
| **Base Class** | `class C : BaseClass` | At most **one** base class (must appear first) |
| **Interfaces** | `class C : BaseClass, IFoo, IBar` | Comma-separated list; unlimited count |

> **Tip:** Keep interfaces small and focused. An interface with 2 or 3 methods (like `IComparable` or `IAsyncDisposable`) is vastly easier to implement, test, and mock than a bloated interface with 30 methods.

## See it

Here is how a single domain class implements both interface contracts:

```csharp
public interface IPrintable { void Print(); }
public interface IAuditable
{
    string AuditId { get; }
    void LogAudit();
}

public class SalesReceipt : IPrintable, IAuditable
{
    public string AuditId { get; init; } = Guid.NewGuid().ToString("N");
    public void Print() => Console.WriteLine($"Printing receipt {AuditId}");
    public void LogAudit() => Console.WriteLine($"Audit logged for {AuditId}");
}
```

The receipt can be assigned to either interface variable:

```csharp
var receipt = new SalesReceipt();
IPrintable printable = receipt;
IAuditable auditable = receipt;

printable.Print();
auditable.LogAudit();
```

## Go deeper

If two implemented interfaces happen to declare a method with the exact same name and signature (e.g. `ISaveable.Save()` and `IBackup.Save()`), explicit interface implementation resolves the collision:
`void ISaveable.Save() { ... }` and `void IBackup.Save() { ... }`. This allows the class to provide two distinct implementations without any naming ambiguity.

Object-oriented polymorphism and interface contracts establish flexible structural abstractions across enterprise systems. By adhering to clean inheritance principles and decoupling high-level services from concrete implementations, software architectures become resilient to changing business requirements and trivial to verify through automated unit testing pipelines.

## Watch out

- If inheriting a base class alongside interfaces, the base class name MUST be listed first before any interfaces.
- Avoid creating "fat" interfaces; split large interfaces into smaller, cohesive contracts.

## Remember

- A class can implement any number of interfaces simultaneously.
- Multiple interface implementation overcomes the single-inheritance restriction.
- Explicit interface implementation cleanly resolves method name collisions across interfaces.
