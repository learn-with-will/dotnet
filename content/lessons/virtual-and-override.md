---
slug: virtual-and-override
title: "Virtual Methods and Dynamic Polymorphism"
topic: inheritance-and-interfaces
kind: concept
summary: "Enable runtime method dispatch and specialized subclass behaviors using virtual and override keywords."
tags:
  - polymorphism
  - virtual
  - override
  - dispatch
related:
  - class-inheritance-basics
  - abstract-classes-and-members
  - sealed-classes-and-methods
---

> **In one line:** Virtual and override enable dynamic polymorphism, executing the most-derived implementation at run time.

## The idea

By default in C#, methods are non-virtual: calling a method invokes the implementation matching the compile-time variable type.

To allow derived classes to specialize or replace a base class method, C# provides dynamic polymorphism through two paired keywords:
- **`virtual`**: Declared on the base class method to signal: "Derived classes are permitted to override this behavior."
- **`override`**: Declared on the derived class method to supply the specialized replacement implementation.

When a method is overridden, the CLR uses **dynamic dispatch** (virtual method tables or vtables). Even if a derived object is held inside a base-type variable, calling the method executes the derived version.

| Keyword | Placement | Meaning |
|---|---|---|
| `virtual` | Base class method | Allows subclasses to override behavior |
| `override` | Derived class method | Provides the specialized implementation |
| `base.Method()` | Inside override | Invokes original base implementation |
| `new` (method) | Derived class method | Hides base method without polymorphism (avoid) |

> **Watch out:** Do not confuse `override` with the `new` modifier on methods. Marking a derived method with `new` merely *hides* the base method. If the object is cast to the base type, calling the method executes the base version, breaking polymorphism.

## See it

Implement polymorphic behavior across specialized subclasses:

```csharp
public class Document
{
    public string Title { get; init; } = "";

    // Virtual method: provides default behavior, allows overriding
    public virtual void Print() => Console.WriteLine($"Printing standard document: {Title}");
}

public class Invoice : Document
{
    public decimal AmountDue { get; init; }

    // Override replaces base behavior polymorphically
    public override void Print() =>
        Console.WriteLine($"Printing Invoice: {Title} with total {AmountDue:C}");
}

// Dynamic dispatch: variable is typed as Document, but holds an Invoice
Document doc = new Invoice { Title = "INV-2026", AmountDue = 450m };
doc.Print(); // Executes Invoice.Print() polymorphically!
```

The runtime dispatches to the derived implementation even though `doc` is declared as `Document`.

## Go deeper

Dynamic dispatch is implemented via an internal vtable (Virtual Method Table) pointer in each object header. Calling a non-virtual method emits the `call` IL instruction (resolved directly at compile time). Calling a virtual method emits the `callvirt` instruction, which inspects the object vtable at run time to find the latest override.

## Watch out

- Forgetting the override keyword causes compiler warning CS0114 and breaks polymorphic dispatch.
- Never call virtual methods from inside a constructor; the derived class constructor has not finished executing yet.

## Remember

- Mark base methods virtual to permit subclasses to override them.
- Use the override keyword on derived methods to replace base class behavior.
- Polymorphic dispatch executes the derived method even through base class references.
