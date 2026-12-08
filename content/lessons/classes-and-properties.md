---
slug: classes-and-properties
title: "Classes, fields and properties"
topic: classes-and-oop
kind: concept
summary: "Model café domain objects with classes, encapsulate state behind properties, and validate inputs cleanly with C# 14's field keyword."
goal: "Create C# classes with auto-properties, required and init setters, and C# 14 field-backed validation."
requires: [project-cafe-order-cli]
aliases: [classes-fields-and-properties]
api: ["class", "init", "field"]
tags: [classes, properties, oop, csharp14]
related: [constructors-and-static, access-modifiers]
---
## Why you need it

> **Key idea:** A **class** groups a café item's data and validation rules into one blueprint instead of scattering loose variables.

In Chapter 6, drink names and prices lived in separate dictionaries. Once drinks also carry sizes, calories, and validation rules, you want a `DrinkItem` type that protects its own data.

## Classes, fields, and properties

> **Class:** a reference-type blueprint that bundles data (fields and properties) with behavior (methods).

> **Property:** a member that looks like a variable to callers (`drink.Price`) while running `get` and `set` logic behind the scenes.

Fields store private data inside an object (`private decimal _price;`). Properties expose controlled access so callers cannot set negative prices.

Use `required` (C# 11+) to force callers to supply a value when creating the object, and `init` (C# 9+) to lock that property after creation:

| Property Style | Syntax | Meaning |
|---|---|---|
| Read-write auto-property | `{ get; set; }` | Anyone can read or update |
| Init-only | `{ get; init; }` | Set once at creation, read-only after |
| Required | `public required string Name { get; init; }` | Compiler blocks `new DrinkItem()` if omitted |
| Read-only computed | `public decimal Tax => Price * 0.08m;` | Computed on each read |

## Validating with C# 14's `field` keyword

> **Key idea:** In **C# 14**, the contextual **`field`** keyword lets a property validate assignments without declaring a separate private backing field.

> **You might think:** Adding validation to a property requires writing a whole extra `private decimal _price;` field above it.
>
> **Actually:** Since C# 14 (.NET 10), writing `field` inside `get` or `set` tells the compiler to generate that hidden backing field for you.

```csharp
// DrinkItem.cs
var latte = new DrinkItem { Name = "Oat Latte", Price = 4.75m };
Console.WriteLine($"{latte.Name}: ${latte.Price:F2}");

try { latte.Price = -2.00m; }
catch (ArgumentOutOfRangeException ex)
{
    Console.WriteLine($"Blocked invalid price: {ex.ParamName}");
}

class DrinkItem
{
    public required string Name { get; init; }
    public decimal Price
    {
        get;
        set => field = value > 0m
            ? value
            : throw new ArgumentOutOfRangeException(nameof(value));
    }
}
```

**Result:**

```text
Oat Latte: $4.75
Blocked invalid price: value
```

## Common mistakes

- **Omitting a `required` property.** Calling `new DrinkItem()` without `Name = ...` fails with `error CS9035: Required member 'DrinkItem.Name' must be set in the object initializer or attribute constructor.` Supply it in `{ ... }`.
- **Reassigning an `init` property later.** Writing `latte.Name = "Mocha";` after construction fails with `error CS8852: Init-only property or indexer 'DrinkItem.Name' can only be assigned in an object initializer...`.
- **Assigning the property name inside its own `set`.** Writing `Price = value;` inside `Price`'s `set` accessor calls itself recursively until `StackOverflowException`. Assign `field = value;` instead.

## Recap

- A `class` bundles fields, properties, and methods into a reference-type blueprint.
- Properties expose safe `get` and `set`/`init` access without breaking callers later.
- Combine `required` and `init` to enforce mandatory fields that stay read-only after creation.
- In C# 14, use `field` inside `set` or `get` to validate values without a manual backing field.

**You now know how classes and C# 14 properties work.** Next, lesson 7.2 sets up object state cleanly with constructors, primary constructors, and `static` helpers.
