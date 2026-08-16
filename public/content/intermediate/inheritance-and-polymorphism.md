---
id: lesson-09
slug: inheritance-and-polymorphism
title: "Inheritance and Polymorphism"
level: intermediate
order: 9
duration: 22
tags:
  - inheritance
  - polymorphism
  - virtual
  - abstract
  - oop
summary: "Reusing and specializing behavior with inheritance: base and derived classes, virtual/override and base, abstract classes and methods, sealed, the object root type, and how polymorphism lets one call do the right thing for each subtype at run time."
---

# Learning Objectives

By the end of this lesson you will be able to:

- Create a **derived class** that inherits from a **base class**.
- Override behavior with **`virtual`**/**`override`** and call the base with **`base`**.
- Define **`abstract`** classes and methods, and know why you can't instantiate them.
- Use **polymorphism** to treat different subtypes uniformly.
- Understand **`sealed`** and the role of the **`object`** root type.

# Why It Matters

**Inheritance** lets a new type reuse and extend an existing one; **polymorphism** lets you write code
against a general type and have it automatically do the right thing for each specific subtype. Together
they're a cornerstone of object-oriented design — and they power much of the .NET libraries you already
use.

# Concept Explanation

### Inheritance

A **derived** (child) class extends a **base** (parent) class with `: BaseClass`, inheriting its
accessible members:

```csharp
public class Animal
{
    public string Name { get; set; } = "";
    public void Eat() => Console.WriteLine($"{Name} eats.");
}

public class Dog : Animal   // Dog "is an" Animal
{
    public void Fetch() => Console.WriteLine($"{Name} fetches.");
}

var d = new Dog { Name = "Rex" };
d.Eat();     // inherited from Animal
d.Fetch();   // Dog's own
```

C# has **single inheritance**: a class has exactly one base class (but can implement many interfaces —
next lesson).

### `virtual` and `override`

To let a subclass **replace** a method's behavior, mark it `virtual` in the base and `override` it in
the derived class. `base.Method()` calls the base version:

```csharp
public class Animal
{
    public virtual string Speak() => "...";
}
public class Dog : Animal
{
    public override string Speak() => "Woof";
}
public class Cat : Animal
{
    public override string Speak() => "Meow";
}
```

### Polymorphism

Now you can hold any animal in an `Animal` variable and get the **right** behavior at run time:

```csharp
Animal[] zoo = [new Dog(), new Cat(), new Animal()];
foreach (Animal a in zoo)
    Console.WriteLine(a.Speak());   // Woof, Meow, ...
```

This is **polymorphism** ("many forms"): the same call, `a.Speak()`, runs the version matching each
object's **actual** type. You can add a new `Animal` subclass without changing the loop.

### Abstract classes and methods

An **`abstract`** class is an incomplete base you **can't instantiate**; an `abstract` method has no
body and **must** be overridden by concrete subclasses:

```csharp
public abstract class Shape
{
    public abstract double Area();          // no body — subclasses must implement
    public void Describe() => Console.WriteLine($"Area = {Area():N2}");
}
public class Circle(double r) : Shape
{
    public override double Area() => Math.PI * r * r;
}
```

Abstract classes are great when subtypes share code *and* a required contract.

### `sealed`

`sealed` on a class prevents further inheritance; on an `override` it prevents further overriding.
Use it to lock down a type you don't intend to be extended.

### The `object` root

Every type ultimately derives from **`object`**. That's why every value has `ToString()`,
`Equals()`, and `GetHashCode()` — you can `override` `ToString()` to make your objects print nicely:

```csharp
public override string ToString() => $"{Name} the dog";
```

# Key Terminology

- **Base / derived class** — the parent type and the child that extends it (`class Child : Parent`).
- **`virtual` / `override`** — declare a method replaceable / provide the replacement.
- **`base`** — call the base class's version of a member.
- **Polymorphism** — one call resolves to the subtype's implementation at run time.
- **`abstract`** — an incomplete class (can't be instantiated) / a method with no body that must be overridden.
- **`sealed`** — prevent further inheritance or overriding.
- **`object`** — the root base type of everything.

# Options and Trade-offs

| Decision | Option A | Option B | How to choose |
| -------- | -------- | -------- | ------------- |
| Reuse | **inheritance** ("is-a") | **composition** ("has-a") | Prefer composition unless there's a true is-a relationship; inheritance is rigid. |
| Base type | **abstract class** | **interface** | Abstract class to share code + state; interface for a pure contract (next lesson). |
| Extensibility | open (`virtual`) | **`sealed`** | Seal types not designed to be extended; leave hooks `virtual` only where extension is intended. |

# Worked Example

Compute total area across mixed shapes polymorphically:

```csharp
public abstract class Shape
{
    public abstract double Area();
}
public class Circle(double r) : Shape
{
    public override double Area() => Math.PI * r * r;
}
public class Rectangle(double w, double h) : Shape
{
    public override double Area() => w * h;
}

Shape[] shapes = [new Circle(2), new Rectangle(3, 4)];
double total = 0;
foreach (Shape s in shapes)
    total += s.Area();      // each call runs the correct override

Console.WriteLine($"Total area: {total:N2}");  // ~24.57
```

The loop knows nothing about circles or rectangles — it just calls `Area()`. Adding a `Triangle`
requires no change here.

# Real World Analogy

Think of a **"Speak" button** on a universal remote pointed at different toys. Press it at a dog toy
and it barks; at a cat toy and it meows. The button (your `Speak()` call) is the same; the response
depends on which toy (object) is in front of it. That's polymorphism.

# Examples

## Example 1 — Basic: shared code in the base

`Animal.Eat()` is written once and inherited by every animal. Subclasses add their own extras (`Fetch`)
without re-implementing shared behavior.

**Why this works:** common members live in the base; specialization lives in the derived classes.

## Example 2 — Real-world: a plugin-style loop

A drawing app keeps a `List<Shape>` and calls `Draw()` on each. New shape types can be dropped in and
the render loop never changes.

**Why this works:** the loop depends only on the abstract `Shape` contract, not concrete types.

## Example 3 — Pitfall: hiding instead of overriding

Writing `public new string Speak()` in a subclass (instead of `override`) **hides** the base method.
Through an `Animal` reference you'd get the base version, not the subclass's — usually a surprise.

**Why this bites:** `new` hides; `override` replaces. For polymorphism you almost always want
`virtual`/`override`.

# Common Mistakes

- **Using `new` to "override".** It hides the member and breaks polymorphism; use `virtual`/`override`.
- **Trying to instantiate an abstract class.** You can only instantiate concrete subclasses.
- **Deep inheritance hierarchies.** They become brittle; prefer composition and shallow trees.
- **Forgetting `base` calls.** When overriding, call `base.Method()` if you still need the base behavior.

# Best Practices

- Model inheritance only for genuine **"is-a"** relationships; otherwise **compose**.
- Keep hierarchies **shallow**; put shared code in the base, specifics in overrides.
- Mark methods `virtual` **only** where you intend extension; consider `sealed` elsewhere.
- Override **`ToString()`** for readable debugging output.

# Summary

- A **derived** class inherits from a single **base** class (`: Base`); it can add and override members.
- **`virtual`/`override`** enable **polymorphism**: one call runs the subtype's implementation at run time.
- **`abstract`** classes/methods define a required contract with shared code; you can't instantiate them.
- **`sealed`** locks down extension; every type derives from **`object`** (hence `ToString`/`Equals`).
- Prefer **composition** over inheritance unless there's a real is-a relationship.

# Flash Cards

Q: What do `virtual` and `override` do together?
A: `virtual` marks a base method as replaceable; `override` provides the replacement in a derived class, enabling polymorphic (run-time) dispatch.

Q: What is polymorphism?
A: The ability to call one method on a base-type reference and have the version matching the object's actual subtype run at run time.

Q: Why can't you instantiate an abstract class?
A: It's incomplete — it may have abstract methods with no body. You must create a concrete subclass that implements them.

Q: How many base classes can a C# class inherit from?
A: Exactly one (single inheritance). A class can, however, implement many interfaces.

Q: What's the difference between `override` and `new` on a method?
A: `override` replaces the base method (polymorphic); `new` hides it (non-polymorphic) — a base-typed reference would still call the base version.

Q: Where do ToString, Equals, and GetHashCode come from?
A: From `object`, the root type every C# type derives from; you can override them (e.g., ToString for readable output).

# Exercises

### Easy
Create an `Employee` base class with a `virtual` `Describe()` method, and a `Manager` subclass that
overrides it to add the team size. Call `Describe()` on both through an `Employee` variable.

### Medium
Make an abstract `PaymentMethod` with an abstract `Pay(decimal amount)` method. Implement `CashPayment`
and `CardPayment`. Loop over an array of `PaymentMethod` and call `Pay` on each.

### Challenging
Add a `Triangle` to the `Shape` example and confirm the area-summing loop needs no changes. Then
override `ToString()` on each shape and print each shape's description — explain how polymorphism made
both additions local.

# Further Reading

- .NET — *Inheritance*: <https://learn.microsoft.com/dotnet/csharp/fundamentals/object-oriented/inheritance>
- .NET — *Polymorphism*: <https://learn.microsoft.com/dotnet/csharp/fundamentals/object-oriented/polymorphism>
- .NET — *Abstract and sealed classes*: <https://learn.microsoft.com/dotnet/csharp/programming-guide/classes-and-structs/abstract-and-sealed-classes-and-class-members>
- .NET — *`override` keyword*: <https://learn.microsoft.com/dotnet/csharp/language-reference/keywords/override>
- .NET — *`System.Object`*: <https://learn.microsoft.com/dotnet/api/system.object>
