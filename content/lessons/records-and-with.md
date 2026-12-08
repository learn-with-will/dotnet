---
slug: records-and-with
title: "Records and with expressions"
topic: data-modeling-and-patterns
kind: task
summary: "Model immutable data cleanly with record and readonly record struct, compare by value with ==, and clone with changes using with."
goal: "Declare C# record and readonly record struct models, compare instances by value, and copy-with-edits using with expressions."
requires: [structs-and-readonly]
aliases: [records-and-value-equality, record-structs-and-with-expressions]
api: ["record", "record struct", "with"]
tags: [records, immutability, equality, data-modeling]
related: [structs-and-readonly, pattern-matching-guide]
---
## Why you need it

> **Key idea:** A **`record`** gives you concise immutable properties, automatic **value equality** (`==`), readable `ToString()`, and non-destructive **`with`** copies in one line.

Corner Café passes `DrinkOrder` DTOs (data transfer objects) across methods, receipts, and web endpoints. Writing `Equals`, `GetHashCode`, and `ToString` by hand for every data class is tedious and error-prone.

## Choosing between `class`, `record`, and `readonly record struct`

```tree
What kind of type are you modeling?
  Mutable entity with identity or inheritance -> class @blue
  Immutable data carrier (DTO, event, message)
    Small value (16 bytes or less, no inheritance) -> readonly record struct @amber
    General data model or inheritance hierarchy -> record (class) @primary
```

## `record` and `readonly record struct`

> **Record:** a reference type (`record`) or value type (`record struct`) with compiler-generated value equality, formatting, and `with` cloning.

Positional syntax `record DrinkOrder(string Name, string Size, decimal Price);` automatically generates `init`-only public properties, a constructor, `==`/`!=`, `IEquatable<T>`, and a clean `ToString()`.

Unlike a plain `record`, a `record struct` has **mutable** `{ get; set; }` properties unless you write `readonly record struct` (C# 10+)! Always add `readonly` to value records unless you specifically need mutation.

> **You might think:** Updating a property via `var large = baseDrink with { Size = "L" };` edits `baseDrink` too.
>
> **Actually:** **`with`** creates a brand-new copy with only the named properties changed, leaving `baseDrink` completely untouched.

```csharp
// Program.cs
var baseDrink = new DrinkOrder("Oat Latte", "M", 4.75m);
var largeDrink = baseDrink with { Size = "L", Price = 5.50m };
var copyDrink = new DrinkOrder("Oat Latte", "M", 4.75m);

Console.WriteLine(baseDrink);
Console.WriteLine(largeDrink);
Console.WriteLine($"Value equal: {baseDrink == copyDrink}");

var pt1 = new CafePoint(10, 20);
var pt2 = pt1 with { X = 15 };
Console.WriteLine($"Record struct: {pt1} -> {pt2}");

record DrinkOrder(string Name, string Size, decimal Price);
readonly record struct CafePoint(int X, int Y);
```

**Result:**

```text
DrinkOrder { Name = Oat Latte, Size = M, Price = 4.75 }
DrinkOrder { Name = Oat Latte, Size = L, Price = 5.50 }
Value equal: True
Record struct: CafePoint { X = 10, Y = 20 } -> CafePoint { X = 15, Y = 20 }
```

## Try it

**Step 1.** Create `OrderCopy.cs` and run `dotnet run OrderCopy.cs`:

```csharp
// OrderCopy.cs
var order1 = new DrinkOrder("Mocha", "M", 5.25m);
var order2 = order1 with { Size = "L", Price = 6.00m };
var order3 = new DrinkOrder("Mocha", "M", 5.25m);

Console.WriteLine($"order1 == order3: {order1 == order3}");
Console.WriteLine($"order1 == order2: {order1 == order2}");

record DrinkOrder(string Name, string Size, decimal Price);
```

**Result:**

```text
order1 == order3: True
order1 == order2: False
```

**Step 2.** Deconstruct `order2` with `var (name, size, price) = order2;` and print each variable.

## Common mistakes

- **Omitting `readonly` on `record struct`.** `record struct` positional properties are mutable (`get; set;`) by default, whereas `record` (class) properties are `init`-only. Write `readonly record struct` for immutable value records.
- **Putting a mutable `List<T>` inside a `record` and expecting deep equality.** Records compare references for `List<T>` properties, so two lists with the same items are not equal under `==`. Store immutable or value collections if equality matters.
- **Trying to inherit a `record` from a `class`.** Records can only inherit from `object` or another `record`, never from a regular `class`.

## Recap

- `record` (C# 9+) creates immutable reference types with value equality (`==`), `ToString()`, and `with` expressions.
- `readonly record struct` (C# 10+) provides the same benefits for small value types.
- `with { Prop = value }` clones the record with selected changes while keeping the original intact.
- Use `class` for mutable stateful services and `record` / `readonly record struct` for data models.

**You now know how to model data with records.** Next, lesson 9.3 introduces `enum` types and `[Flags]` bitsets.
