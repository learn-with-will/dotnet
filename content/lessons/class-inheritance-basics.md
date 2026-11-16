---
slug: class-inheritance-basics
title: "Class Inheritance and Base Classes"
topic: inheritance-and-interfaces
kind: concept
summary: "Reuse and extend functionality across related types using single inheritance and base constructors."
tags:
  - inheritance
  - base-class
  - oop
  - reuse
related:
  - virtual-and-override
  - abstract-classes-and-members
  - sealed-classes-and-methods
---

> **In one line:** Inheritance allows a derived class to inherit, reuse, and extend the state and behavior of a base class.

## The idea

**Inheritance** is an object-oriented mechanism where a new class (the **derived** or subclass) inherits fields, properties, and methods from an existing class (the **base** or superclass). This models "is-a" relationships (e.g. an `Employee` is a `Person`).

Key rules of C# class inheritance:
- **Single Inheritance**: A class can inherit directly from **only one** base class. C# does not support multiple class inheritance.
- **Base Constructor Chaining**: A derived class constructor must invoke a base class constructor, written with the `: base(...)` syntax.
- **The `protected` Modifier**: Members marked as `protected` are hidden from the outside public, but accessible to any derived class.

| Term | Role | C# Syntax |
|---|---|---|
| **Base Class** | The parent class providing shared logic | `public class Entity { ... }` |
| **Derived Class** | The child class extending functionality | `public class Order : Entity` |
| **Base Access** | Calling a base member or constructor | `base.Save();` or `: base(id)` |
| **System.Object** | The ultimate root base of all C# types | Implicit root of every class |

> **Tip:** Before using inheritance, ask whether the relationship is truly "is-a" or if composition ("has-a") is cleaner. Prefer composition over inheritance when types merely want to reuse helper logic.

## See it

Implement base class inheritance and constructor chaining:

```csharp
// Base class providing common identity
public class Person(string name, int age)
{
    public string Name { get; } = name;
    public int Age { get; } = age;

    public void Describe() => Console.WriteLine($"{Name}, age {Age}");
}

// Derived class extending Person with job title
public class Employee(string name, int age, string title) : Person(name, age)
{
    public string Title { get; } = title;

    public void Work() => Console.WriteLine($"{Name} is working as a {Title}.");
}

var emp = new Employee("Sarah", 32, "Software Architect");
emp.Describe(); // Inherited from Person
emp.Work();     // Defined on Employee
```

The derived class `Employee` inherits `Name`, `Age`, and `Describe()` automatically.

## Go deeper

Every class in .NET inherits directly or indirectly from **`System.Object`** (aliased by the C# keyword `object`). This means every C# object automatically provides four standard virtual methods: `ToString()` (text representation), `Equals(object)` (equality check), `GetHashCode()` (hash table lookup), and `GetType()` (runtime reflection).

## Watch out

- C# does not support multiple class inheritance; a class cannot inherit from more than one base class (use interfaces instead).
- If a base class does not have a parameterless constructor, the derived class constructor must explicitly call : base(...).

## Remember

- Inheritance establishes an "is-a" relationship, reusing code from a single base class.
- Use the base keyword to call base constructors and base class methods.
- All C# types ultimately inherit from System.Object.
