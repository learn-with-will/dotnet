---
slug: constructors-and-static
title: "Constructors, initializers and static members"
topic: classes-and-oop
kind: task
summary: "Initialize objects with constructors and C# 12 primary constructors, and share type-level helpers using static members."
goal: "Write classes with primary and overloaded constructors, distinguish instance from static members, and use static helper classes."
requires: [classes-and-properties]
aliases: [constructors-and-initializers, static-members-and-classes]
api: ["static", "this(...)", "const"]
tags: [constructors, static, primary-constructors, classes]
related: [classes-and-properties, access-modifiers]
---
## Why you need it

> **Key idea:** **Constructors** guarantee an object starts in a valid state, while **`static`** members hold shared helpers that belong to the type itself.

Corner Café wants every `MenuDrink` to have a name and price right from `new MenuDrink("Espresso", 3.00m)`. Meanwhile, a shared tax rate (`0.08m`) belongs to the whole café rather than to one cup.

## Primary and overloaded constructors

> **Constructor:** a special method that runs automatically when `new` creates an instance of a type.

Since **C# 12**, you can put constructor parameters right on the class header as a **primary constructor** (`class MenuDrink(string name, decimal price)`). Extra constructors chain back to it with `: this(...)`.

```csharp
// MenuDrink.cs
var espresso = new MenuDrink("Espresso", 3.00m);
var freeWater = new MenuDrink("Tap Water");

Console.WriteLine(espresso.FormatTag());
Console.WriteLine(freeWater.FormatTag());

class MenuDrink(string name, decimal price)
{
    public string Name { get; } = name;
    public decimal Price { get; } = price;

    public MenuDrink(string name) : this(name, 0.00m) { }

    public string FormatTag() => $"{Name} (${Price:F2})";
}
```

**Result:**

```text
Espresso ($3.00)
Tap Water ($0.00)
```

> **You might think:** Writing `class MenuDrink(string name, decimal price)` creates public properties `Name` and `Price` automatically.
>
> **Actually:** For a `class`, primary constructor parameters are not public properties by default. You declare properties like `public string Name { get; } = name;` yourself (unlike `record`, covered in Chapter 9).

## Instance versus `static` members

> **Static member:** a field, property, or method that belongs to the class itself rather than to any single object instance.

| Aspect | Instance Member | `static` Member |
|---|---|---|
| How you call it | `espresso.FormatTag()` | `CafeMath.ComputeTax(10m)` |
| Accesses `this` data? | Yes (`Name`, `Price`) | No, works without creating an instance |
| Good for | Drink-specific data | Shared constants, pure math helpers |

Mark a utility class `static class CafeMath` when it only holds constants and stateless helper methods. The compiler stops anyone from writing `new CafeMath()`.

## Try it

**Step 1.** Create `CafePricing.cs` and run `dotnet run CafePricing.cs`:

```csharp
// CafePricing.cs
var latte = new MenuDrink("Latte", 4.50m);
Console.WriteLine(latte.FormatTag());
Console.WriteLine($"Tax on $10.00: ${CafeMath.ComputeTax(10.00m):F2}");

class MenuDrink(string name, decimal price)
{
    public string Name { get; } = name;
    public decimal Price { get; } = price;
    public string FormatTag() => $"{Name} (${Price:F2})";
}

static class CafeMath
{
    public const decimal TaxRate = 0.08m;
    public static decimal ComputeTax(decimal subtotal)
        => Math.Round(subtotal * TaxRate, 2, MidpointRounding.AwayFromZero);
}
```

**Result:**

```text
Latte ($4.50)
Tax on $10.00: $0.80
```

**Step 2.** Try writing `new CafeMath()` and observe the compiler error telling you static classes cannot be instantiated.

## Common mistakes

- **Calling an instance method from a `static` method.** Inside `CafeMath.ComputeTax`, `Name` does not exist because there is no instance. Pass needed values as parameters.
- **Instantiating a `static class`.** Writing `new CafeMath()` fails with `error CS0712: Cannot create an instance of the static class 'CafeMath'`. Call `CafeMath.ComputeTax(...)` directly.
- **Assuming primary constructor parameters become public properties on a `class`.** Expose explicit properties like `public string Name { get; } = name;` when callers need to read them.

## Recap

- Constructors initialize an object when `new` runs; C# 12 primary constructors keep short classes concise.
- Chain secondary constructors with `: this(...)` to avoid duplicating validation or setup.
- Instance members belong to one object (`espresso.FormatTag()`), while `static` members belong to the type (`CafeMath.ComputeTax(...)`).
- Mark stateless helper classes `static class` so callers cannot create empty instances.

**You now know constructors and static members.** Next, lesson 7.3 closes Track 1 by controlling visibility with access modifiers and encapsulation.
