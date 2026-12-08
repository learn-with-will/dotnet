---
slug: inheritance-and-polymorphism-guide
title: "Inheritance, virtual and override"
topic: inheritance-and-interfaces
kind: concept
summary: "Share common state with base classes, specialize behavior with virtual and override, and use polymorphism across Corner Café items."
goal: "Extend base classes in C#, override virtual methods safely, and recognize when composition beats deep inheritance."
requires: [access-modifiers]
aliases: [class-inheritance-basics, virtual-and-override]
api: ["virtual", "override", "base"]
tags: [inheritance, polymorphism, virtual, override, oop]
related: [abstract-and-sealed, interfaces-and-contracts]
---
## Why you need it

> **Key idea:** **Inheritance** shares common code in a base class, while **`virtual` and `override`** let subclasses customize behavior polymorphically.

Corner Café sells both drinks and pastries. Every item has a `Name` and `Price`, yet a drink also reports whether it is iced or hot. Instead of duplicating `Name` and `Price`, `Drink` and `Pastry` can inherit from `MenuItem`.

## Inheritance, `virtual`, and `override`

> **Inheritance:** a class-level mechanism (`class Drink : MenuItem`) where a derived class reuses and extends a base class.

> **Polymorphism:** treating different subclasses through a shared base type while each instance runs its own overridden behavior.

C# allows single class inheritance only (a class has at most one direct base class). By default, methods are *not* overridable—mark a base method `virtual` to allow subclasses to customize it with `override`.

```csharp
// Program.cs
MenuItem[] items = [new Drink("Latte", 4.50m, true), new Pastry("Croissant", 3.50m)];
foreach (var item in items)
{
    Console.WriteLine(item.Describe());
}

class MenuItem(string name, decimal price)
{
    public string Name { get; } = name;
    public decimal Price { get; } = price;
    public virtual string Describe() => $"{Name}: ${Price:F2}";
}

class Drink(string name, decimal price, bool isIced) : MenuItem(name, price)
{
    public override string Describe()
        => $"{base.Describe()} ({(isIced ? "iced" : "hot")})";
}

class Pastry(string name, decimal price) : MenuItem(name, price);
```

**Result:**

```text
Latte: $4.50 (iced)
Croissant: $3.50
```

Calling `base.Describe()` reuses the base implementation instead of copying string formatting code.

## Inheritance versus composition

> **You might think:** Every shared behavior belongs in a deep class inheritance tree.
>
> **Actually:** Prefer **composition** (holding helper objects such as a `PricingRule` field) whenever the relationship is "has-a" rather than a true "is-a" hierarchy. Deep inheritance trees are brittle to refactor.

## Common mistakes

- **Omitting `virtual` on the base method.** Writing `override` in a subclass when the base method lacks `virtual` (or `abstract`) fails with `error CS0506`.
- **Hiding a method with `new` by accident.** Leaving off `override` triggers compiler warning `CS0108` and dispatches on the variable's declared type (`MenuItem`) rather than the runtime object (`Drink`).
- **Trying to inherit from two classes.** C# forbids multiple class inheritance (`class A : B, C`); implement multiple interfaces instead.

## Recap

- Derive a class with `: BaseClass` to inherit its non-private members; C# supports single class inheritance.
- Mark base methods `virtual` and subclass implementations `override` for polymorphic dispatch.
- Call `base.Method()` inside an override to build on base behavior without duplicating code.
- Favor composition over deep inheritance when modeling flexible capabilities.

**You now know how C# inheritance and `virtual` dispatch work.** Next, lesson 8.2 locks down base contracts and hierarchies with `abstract` and `sealed`.
