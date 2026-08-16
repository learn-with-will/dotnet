---
id: lesson-10
slug: interfaces
title: "Interfaces"
level: intermediate
order: 10
duration: 22
tags:
  - interfaces
  - contracts
  - abstraction
  - polymorphism
  - decoupling
summary: "Programming to contracts with interfaces: defining and implementing them, why coding against an interface decouples your code, implementing multiple interfaces, default interface members, explicit implementation, and the key BCL interfaces like IComparable, IEnumerable, and IDisposable."
---

# Learning Objectives

By the end of this lesson you will be able to:

- Define an **interface** and **implement** it in a class or struct.
- Explain why **programming to an interface** decouples code and enables testing.
- Implement **multiple interfaces** on one type.
- Use **default interface members** and **explicit implementation**.
- Recognize important **BCL interfaces** (`IComparable<T>`, `IEnumerable<T>`, `IDisposable`).

# Why It Matters

An **interface** is a **contract**: a list of members a type promises to provide, without saying how.
Interfaces let unrelated types be used interchangeably, let you swap implementations (real vs test),
and are the backbone of dependency injection — the technique that keeps large .NET apps flexible.

# Concept Explanation

### What an interface is

An interface declares members (methods, properties, events) but traditionally no implementation. By
convention interface names start with **`I`**:

```csharp
public interface INotifier
{
    void Send(string message);
}
```

### Implementing an interface

A class implements an interface by listing it and providing all its members:

```csharp
public class EmailNotifier : INotifier
{
    public void Send(string message) => Console.WriteLine($"Email: {message}");
}
public class SmsNotifier : INotifier
{
    public void Send(string message) => Console.WriteLine($"SMS: {message}");
}
```

### Programming to the interface

Code that depends on `INotifier` — not on a concrete class — works with **any** implementation:

```csharp
void Alert(INotifier notifier, string msg) => notifier.Send(msg);

Alert(new EmailNotifier(), "Build passed");
Alert(new SmsNotifier(), "Build passed");
```

This **decoupling** is the point: `Alert` doesn't care *how* the message is sent. You can add a
`SlackNotifier` later, or pass a fake notifier in tests, with no change to `Alert`. A type can be used
polymorphically through any interface it implements.

### Multiple interfaces

Unlike base classes, a type can implement **many** interfaces:

```csharp
public class Document : IPrintable, ISaveable { /* implement both */ }
```

### Default interface members

Since **C# 8**, an interface can provide a **default implementation** for a member, so implementers can
inherit it instead of writing their own:

```csharp
public interface INotifier
{
    void Send(string message);
    void SendUrgent(string message) => Send("URGENT: " + message);  // default
}
```

Use this sparingly — mainly to add a method to an existing interface without breaking implementers.

### Explicit implementation

If two interfaces declare a member with the same name, or you want to hide a member from the class's
public surface, implement it **explicitly** (qualified by the interface, no access modifier):

```csharp
void IPrintable.Print() { /* only callable via an IPrintable reference */ }
```

### Key BCL interfaces

You'll meet these constantly:

- **`IComparable<T>`** — defines `CompareTo`, so a type can be sorted.
- **`IEnumerable<T>`** — makes a type iterable with `foreach` (LINQ builds on it).
- **`IDisposable`** — defines `Dispose()` for deterministic cleanup with `using` (a later lesson).

# Key Terminology

- **Interface** — a contract of members with no (or default) implementation; names start with `I`.
- **Implement** — provide the interface's members in a class/struct (`class C : IThing`).
- **Program to an interface** — depend on the contract, not a concrete type (decoupling).
- **Default interface member** — a method/property with a body declared in the interface (C# 8).
- **Explicit implementation** — implementing a member qualified by the interface name.
- **`IComparable<T>` / `IEnumerable<T>` / `IDisposable`** — core BCL contracts for ordering, iteration, cleanup.

# Options and Trade-offs

| Decision | Interface | Abstract class | How to choose |
| -------- | --------- | -------------- | ------------- |
| Relationship | "**can do**" (capability) | "**is a**" (identity) | Interface for a capability many unrelated types share; abstract class for a family with shared code/state. |
| Multiplicity | implement **many** | inherit **one** | Need several contracts on one type ⇒ interfaces. |
| Shared code/state | limited (default members, no fields) | full (fields, constructors) | Need shared fields/constructor logic ⇒ abstract class. |

# Worked Example

Swap implementations behind one contract — the essence of decoupling:

```csharp
public interface IGreeter
{
    string Greet(string name);
}
public class FormalGreeter : IGreeter
{
    public string Greet(string name) => $"Good day, {name}.";
}
public class CasualGreeter : IGreeter
{
    public string Greet(string name) => $"Hey {name}!";
}

// This method depends only on the contract:
void Welcome(IGreeter greeter) => Console.WriteLine(greeter.Greet("Ada"));

Welcome(new FormalGreeter());  // Good day, Ada.
Welcome(new CasualGreeter());  // Hey Ada!
```

`Welcome` is written once and works with any current or future `IGreeter` — including a test double.

# Real World Analogy

An interface is a **power socket standard**. Any appliance with the right plug (implements the
interface) works in the wall, and the wall doesn't care whether it's a lamp or a charger. Manufacturers
build to the socket contract; the socket works with all of them.

# Examples

## Example 1 — Basic: sortable type

Implement `IComparable<T>` on a `Product` (compare by price) and `list.Sort()` just works — the sort
algorithm calls your `CompareTo`.

**Why this works:** the framework's sorting depends on the `IComparable<T>` contract, which your type fulfills.

## Example 2 — Real-world: testable dependencies

A service takes an `IClock` interface instead of calling `DateTime.Now` directly. In tests you pass a
`FakeClock` returning a fixed time, making time-dependent logic deterministic.

**Why this works:** depending on the interface lets you substitute a controlled implementation in tests.

## Example 3 — Pitfall: depending on a concrete type

A class that `new`s up an `EmailNotifier` internally can't be tested without sending email and can't
switch to SMS.

**Why this bites:** hard-coding the concrete type couples you to it. Accept an `INotifier` from the
outside instead (dependency injection, covered later).

# Common Mistakes

- **Depending on concrete classes** where an interface would decouple you.
- **Overusing default interface members** to smuggle in behavior; keep interfaces mostly contracts.
- **Confusing interface with abstract class.** Interfaces can't hold instance fields or constructors.
- **Forgetting to implement every member** — the class won't compile until all are provided.

# Best Practices

- Name interfaces with a leading **`I`** and after a **capability** (`IValidator`, `IRepository`).
- Keep interfaces **small and focused** (a few related members) so they're easy to implement and mock.
- **Accept interfaces** as parameters/dependencies; return concrete types when it helps callers.
- Implement standard BCL interfaces (`IComparable<T>`, `IEnumerable<T>`, `IDisposable`) so your types
  work with the framework.

# Summary

- An **interface** is a contract; a type **implements** it by providing its members.
- **Programming to an interface** decouples code, enables swapping implementations, and makes testing easy.
- A type can implement **many** interfaces (vs one base class).
- **Default interface members** (C# 8) and **explicit implementation** cover evolution and name clashes.
- Key BCL interfaces — **`IComparable<T>`**, **`IEnumerable<T>`**, **`IDisposable`** — plug your types
  into the framework.

# Flash Cards

Q: What is an interface in C#?
A: A contract listing members (methods, properties, events) that an implementing type must provide, without dictating how — enabling polymorphism and decoupling.

Q: Why is "programming to an interface" valuable?
A: Code depends on the contract, not a concrete class, so you can swap implementations (including test doubles) without changing that code.

Q: How does implementing interfaces differ from inheriting a class?
A: A type can implement many interfaces but inherit only one base class; interfaces are contracts (no instance fields/constructors), classes can share code and state.

Q: What are default interface members (C# 8)?
A: Interface members that include a body, so implementers can use the default instead of providing their own — mainly to evolve an interface without breaking implementers.

Q: When would you use explicit interface implementation?
A: To resolve a name clash between two interfaces, or to keep a member off the class's public surface (callable only via the interface reference).

Q: Name three important BCL interfaces and what they enable.
A: IComparable<T> (sorting via CompareTo), IEnumerable<T> (foreach/LINQ iteration), IDisposable (deterministic cleanup with using).

# Exercises

### Easy
Define an `IShape` interface with a `double Area()` method. Implement it in `Circle` and `Square`, and
call `Area()` through an `IShape` variable.

### Medium
Create an `ILogger` interface with `Log(string message)`. Write a `ConsoleLogger` and a `MemoryLogger`
(stores messages in a list). Write a method that takes an `ILogger` and logs a few messages; run it with
both implementations.

### Challenging
Make a `Temperature` type implement `IComparable<Temperature>` (compare by degrees). Put several in a
`List<Temperature>`, call `Sort()`, and print them in order. Explain what `Sort` relies on.

# Further Reading

- .NET — *Interfaces*: <https://learn.microsoft.com/dotnet/csharp/fundamentals/types/interfaces>
- .NET — *Define and implement interfaces (tutorial)*: <https://learn.microsoft.com/dotnet/csharp/fundamentals/types/interfaces>
- .NET — *Default interface methods*: <https://learn.microsoft.com/dotnet/csharp/advanced-topics/interface-implementation/default-interface-methods-versions>
- .NET — *`IComparable<T>`*: <https://learn.microsoft.com/dotnet/api/system.icomparable-1>
- .NET — *`IEnumerable<T>`*: <https://learn.microsoft.com/dotnet/api/system.collections.generic.ienumerable-1>
