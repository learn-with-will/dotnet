---
slug: defining-and-implementing-interfaces
title: "Defining and Implementing Interfaces"
topic: inheritance-and-interfaces
kind: concept
summary: "Establish pure contracts of methods and properties that any class or struct can implement."
tags:
  - interfaces
  - contracts
  - abstraction
  - polymorphism
related:
  - multiple-interface-implementation
  - common-bcl-interfaces
  - dependency-abstraction-with-interfaces
---

> **In one line:** An interface defines a contract of methods, properties, and events without holding instance state.

## The idea

An **interface** defines a pure behavioral contract. It specifies *what* a type can do, without specifying *how* it does it. Unlike classes, interfaces contain no instance fields and hold no instance state.

Any class or struct that **implements** an interface must supply public implementations for all members declared by that interface.

By convention in .NET, interface identifiers always start with a capital **`I`** (e.g. `ILogger`, `IDisposable`, `IRepository`).

| Trait | Class | Interface |
|---|---|---|
| **Purpose** | Blueprint with state and code | Pure behavioral contract |
| **Inheritance** | Single base class only | Implement unlimited interfaces |
| **Instance Fields** | Yes | No (strictly forbidden) |
| **Naming** | `Order`, `Customer` | `IOrder`, `ICustomer` |

> **Tip:** Modern C# supports **Default Interface Methods** (DIM), allowing interfaces to provide a default implementation for a method. This allows library authors to add new members to an interface without breaking existing third-party implementers.

## See it

Define and implement a logging interface contract:

```csharp
// Define the contract
public interface IMessageLogger
{
    void Log(string message);
    int LogCount { get; }
}

// Implement the contract
public class ConsoleLogger : IMessageLogger
{
    public int LogCount { get; private set; }

    public void Log(string message)
    {
        LogCount++;
        Console.WriteLine($"[LOG] {message}");
    }
}

// Consume via the interface abstraction
IMessageLogger logger = new ConsoleLogger();
logger.Log("Application initialized.");
Console.WriteLine($"Total logs: {logger.LogCount}");
```

The consumer interacts with `IMessageLogger`, completely decoupled from `ConsoleLogger`.

## Go deeper

C# supports **explicit interface implementation**. If a class implements an interface explicitly (`void IMessageLogger.Log(string m)`), that method cannot be called through the concrete class instance directly; it can only be invoked after casting the object to the interface type (`((IMessageLogger)obj).Log(m)`). This is useful for hiding low-level infrastructure contracts from the primary public API surface of a class.

## Watch out

- Interfaces cannot declare instance fields; all state must reside in the implementing class or struct.
- All interface members implemented implicitly must be declared public on the implementing class.

## Remember

- Interfaces define contracts of methods and properties without storing instance state.
- Interface names always begin with a capital "I" by .NET convention.
- Classes can implement multiple interfaces, enabling powerful decoupled polymorphism.
