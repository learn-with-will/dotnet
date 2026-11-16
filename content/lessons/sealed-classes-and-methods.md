---
slug: sealed-classes-and-methods
title: "Sealing Classes and Members"
topic: inheritance-and-interfaces
kind: technique
summary: "Prevent unwanted extension and protect invariants by locking classes and overrides with sealed."
tags:
  - sealed
  - design
  - invariants
  - security
related:
  - class-inheritance-basics
  - virtual-and-override
  - abstract-classes-and-members
---

> **In one line:** The sealed keyword prevents classes from being inherited and prevents virtual methods from being overridden further.

## The idea

While inheritance is powerful, unconstrained inheritance can introduce bugs and security vulnerabilities. When developers subclass an existing class, they can override methods in ways that violate original business invariants or leak sensitive state.

The **`sealed`** modifier is used to forbid inheritance:
- **`sealed class`**: Prevents any other class from inheriting from it. If someone attempts `class Sub : MySealedClass`, the compiler reports an error. (For example, `System.String` is sealed).
- **`sealed override`**: Placed on an overridden method in a derived class to prevent further subclasses down the inheritance chain from overriding that method again.

| Keyword | Placed On | Effect |
|---|---|---|
| `sealed class` | Class declaration | Completely forbids inheritance |
| `sealed override` | Overridden method | Locks the method against further overrides |

> **Note:** Marking classes `sealed` provides a performance boost! The JIT compiler can de-virtualize method calls, turning virtual calls into direct, inlinable CPU calls because it knows no subclasses exist.

## See it

Lock a security-sensitive class and method using `sealed`:

```csharp
public class BaseService
{
    public virtual void Authenticate() => Console.WriteLine("Base auth");
}

public class SecureService : BaseService
{
    // Sealed override: subclasses cannot alter Authenticate
    public sealed override void Authenticate() => Console.WriteLine("Secure encrypted auth");
}

// Sealed class: nobody can inherit from CryptoEngine
public sealed class CryptoEngine
{
    public byte[] Encrypt(byte[] data) => [..data];
}

// public class HackerEngine : CryptoEngine { } // Compiler Error CS0509!
```

The `CryptoEngine` guarantees its security implementation cannot be subclassed or tampered with.

## Go deeper

Modern .NET engineering heavily advocates "design for inheritance or forbid it." Many classes in modern frameworks (such as EF Core DbContext implementations or ASP.NET Core middleware) are marked `sealed` by default. Sealing classes simplifies maintenance because library authors do not have to worry about breaking unknown external derived classes when refactoring internal logic.

Object-oriented polymorphism and interface contracts establish flexible structural abstractions across enterprise systems. By adhering to clean inheritance principles and decoupling high-level services from concrete implementations, software architectures become resilient to changing business requirements and trivial to verify through automated unit testing pipelines.

## Watch out

- You cannot seal an abstract class; abstract requires inheritance while sealed forbids it (compiler error CS0500).
- The sealed modifier on methods can only be applied to methods that are overriding a virtual base method.

## Remember

- sealed classes cannot be inherited by any other class.
- sealed override locks an overridden method against further subclass overriding.
- Sealing classes protects invariants, improves security, and enables JIT call devirtualization.
