---
slug: dependency-abstraction-with-interfaces
title: "Decoupling Code with Interfaces"
topic: inheritance-and-interfaces
kind: pattern
summary: "Program against abstractions rather than concrete classes to facilitate unit testing and loose coupling."
tags:
  - interfaces
  - dependency-inversion
  - testing
  - architecture
related:
  - defining-and-implementing-interfaces
  - multiple-interface-implementation
  - common-bcl-interfaces
---

> **In one line:** Program to interfaces rather than concrete implementations to achieve loose coupling and easy testability.

## The idea

When a high-level business class directly instantiates and depends upon concrete low-level implementations (like a concrete `SqlDatabase` or `SmtpEmailSender`), it becomes tightly coupled:
- You cannot test the business class without running real databases or sending real emails.
- You cannot change the underlying technology without modifying the business logic.

The **Dependency Inversion Principle (DIP)** states that high-level modules should depend on **abstractions** (interfaces), not concrete implementations.
By programming to an interface (e.g. `INotificationService`), the business class only knows the interface contract. At run time, the dependency injection container injects the real production service, while automated unit test suites inject fake or mock implementations.

| Approach | Coupling | Testability | Flexibility |
|---|---|---|---|
| **Direct Concrete Dependency** | Tight | Low (requires real network/DB) | Hard to swap implementations |
| **Interface Abstraction** | Loose | High (trivial to mock/fake) | Swap via configuration/DI |

> **Tip:** This pattern is called "Programming to an Interface." It is the cornerstone of modern testable .NET architecture.

## See it

Declare the interface abstraction and dependent service:

```csharp
public interface INotifier { void Send(string message); }

public class OrderProcessor(INotifier notifier)
{
    public void CompleteOrder(string orderId) =>
        notifier.Send($"Order {orderId} completed successfully.");
}
```

In unit tests, inject a lightweight fake implementation:

```csharp
public class FakeNotifier : INotifier
{
    public string? LastMessage { get; private set; }
    public void Send(string message) => LastMessage = message;
}

var fake = new FakeNotifier();
var processor = new OrderProcessor(fake);
processor.CompleteOrder("ORD-100");
Console.WriteLine($"Verified: {fake.LastMessage}");
```

## Go deeper

Interface abstraction enables **Polymorphic Inversion**. In classic procedural software, architectural control flows in the same direction as source code dependencies (UI calls Business Logic, which calls Database). With interface abstraction, the Business Logic defines the interface contract, and the Database layer implements it. Control flows downward, but the dependency points upward toward the domain core.

## Watch out

- Do not create interfaces for every single class dogmatically; abstract external boundaries (I/O, databases, APIs) and classes with multiple implementations.
- Avoid leaking implementation details into interface contracts (e.g. an interface named IOrderRepository should not have a method named ExecuteSql).

## Remember

- Program to interfaces rather than concrete types to decouple system components.
- Interface abstractions allow unit tests to substitute fakes for slow external dependencies.
- Dependency injection supplies the concrete implementation at run time.
