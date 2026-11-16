---
slug: abstract-classes-and-members
title: "Abstract Classes and Abstract Members"
topic: inheritance-and-interfaces
kind: pattern
summary: "Declare incomplete base types that enforce mandatory method implementations in derived classes."
tags:
  - abstract
  - base-class
  - contracts
  - oop
related:
  - class-inheritance-basics
  - virtual-and-override
  - sealed-classes-and-methods
---

> **In one line:** Abstract classes define incomplete base blueprints that cannot be instantiated and require derived implementations.

## The idea

Sometimes a base class represents an abstract concept that should never exist on its own. For example, a `Shape` class has no sensible default implementation of `CalculateArea()`, but every concrete shape (`Circle`, `Rectangle`) must have one.

C# provides **`abstract`** classes and members for this exact purpose:
- **`abstract class`**: A class that **cannot be instantiated** directly with `new`. It exists solely to serve as a base class.
- **`abstract method`**: A method signature declared with **no body** inside an abstract class. Every non-abstract derived class is **required** to supply an `override` implementation.
- Abstract classes can also contain regular non-abstract fields, properties, constructors, and fully implemented methods that derived classes inherit directly.

| Class Kind | Can Instantiate (`new`)? | Can Contain Abstract Methods? | Contains Implementation? |
|---|---|---|---|
| **Concrete Class** | Yes | No | Full implementation |
| **Abstract Class** | No | Yes | Partial or full implementation |
| **Interface** | No | No (pure contract) | Defaults only (no instance state) |

> **Tip:** Use an abstract class when multiple closely related types share common state and internal code, but require derived classes to implement core variable algorithms.

## See it

Define an abstract base class with mandatory abstract methods:

```csharp
public abstract class Notification
{
    public DateTime CreatedAt { get; } = DateTime.UtcNow;

    // Abstract method: no body; derived classes MUST implement
    public abstract void Send(string message);

    // Concrete helper method inherited by all subclasses
    public void Log(string message) =>
        Console.WriteLine($"[{CreatedAt:HH:mm:ss}] Logging: {message}");
}

public class EmailNotification(string recipient) : Notification
{
    public override void Send(string message) =>
        Console.WriteLine($"Sending email to {recipient}: {message}");
}

// Usage: Notification n = new Notification(); // Compiler Error CS0144!
Notification notification = new EmailNotification("admin@example.com");
notification.Send("Server rebooting.");
```

The compiler guarantees that every concrete subclass implements `Send`.

## Go deeper

Abstract classes enable the classic **Template Method Design Pattern**. An abstract base class can define a concrete public algorithm method (e.g. `ProcessReport()`) that calls several protected abstract step methods (`ExtractData()`, `FormatOutput()`, `Publish()`). Derived classes customize individual steps without altering the overall execution workflow.

## Watch out

- You cannot instantiate an abstract class using new; you must instantiate a concrete derived subclass.
- Every abstract method in a base class must be implemented with override in derived classes, unless the derived class is also abstract.

## Remember

- abstract classes cannot be instantiated and serve as base class blueprints.
- abstract methods have no body and must be implemented by non-abstract subclasses.
- Abstract classes can contain both concrete helper methods and abstract method contracts.
