---
slug: built-in-types
title: "Built-in types and decimal"
topic: types-and-variables
kind: concept
summary: "Choose the right C# built-in type for counts, text, flags, and exact decimal money math, and use var cleanly."
goal: "Pick between int, double, decimal, bool, char, and string in C#, and use var without losing static typing."
requires: [projects-and-nuget]
aliases: [built-in-types-and-decimal, type-inference-with-var]
api: ["decimal", "var", "double"]
tags: [types, decimal, var, fundamentals]
related: [value-and-reference-types, conversions-and-parsing]
---
## Why you need it

> **Key idea:** Every variable in C# has a fixed **type** checked before your program runs, and **`decimal`** keeps money math exact.

Corner Café needs whole numbers for cup counts, exact prices like `$3.00`, drink names, and open/closed flags. Picking the wrong number type causes real billing bugs.

Binary floating-point types like `double` cannot represent `0.1` or `0.2` exactly. Using `decimal` stores base-10 fractions accurately to 28–29 significant digits.

> **Static typing:** checking every variable's type at compile time so mismatched operations fail before the program runs.

## Everyday built-in types

> **Key idea:** Use **`int`** for whole numbers, **`decimal`** for money, **`double`** for measurements, **`bool`** for flags, and **`string`** for text.

| Keyword | .NET Type | Size / Range | Café Use Case |
|---|---|---|---|
| `int` | `System.Int32` | Whole numbers (~±2.1 billion) | Cup counts, order IDs |
| `long` | `System.Int64` | Huge whole numbers | High-volume log IDs |
| `double` | `System.Double` | 64-bit binary float (~15–17 digits) | Temperature, averages |
| `decimal` | `System.Decimal` | 128-bit base-10 float (28–29 digits) | Prices, tax, totals (`m` suffix) |
| `bool` | `System.Boolean` | `true` or `false` | Is decaf, is open |
| `char` | `System.Char` | Single UTF-16 code unit (`'M'`) | Size code `'S'`, `'M'`, `'L'` |
| `string` | `System.String` | Text sequence (`"Latte"`) | Drink names, receipts |

> **You might think:** `double` is fine for prices because `$3.00` looks simple.
>
> **Actually:** `0.1 + 0.2` in `double` equals `0.30000000000000004`. Always add the `m` suffix (`0.1m + 0.2m`) so money uses `decimal`.

```csharp
// Program.cs
int cups = 3;
decimal espressoPrice = 3.00m;
double floatSum = 0.1 + 0.2;
decimal exactSum = 0.1m + 0.2m;
bool isOpen = true;
char size = 'M';
var cafe = "Corner Café";

Console.WriteLine($"Cups: {cups}, Size: {size}, Open: {isOpen}");
Console.WriteLine($"double 0.1 + 0.2 = {floatSum:R}");
Console.WriteLine($"decimal 0.1m + 0.2m = {exactSum}");
Console.WriteLine($"3 * ${espressoPrice} at {cafe} = ${cups * espressoPrice:F2}");
```

**Result:**

```text
Cups: 3, Size: M, Open: True
double 0.1 + 0.2 = 0.30000000000000004
decimal 0.1m + 0.2m = 0.3
3 * $3.00 at Corner Café = $9.00
```

## Type inference with `var`

> **Key idea:** **`var`** asks the compiler to infer the static type from the right-hand expression—it never makes a variable dynamic.

> **Type inference:** letting the C# compiler figure out a variable's exact static type from its initial value.

Writing `var cafe = "Corner Café";` still gives `cafe` the compile-time type `string`. You cannot assign `cafe = 42;` on the next line.

Use `var` when the right-hand side already names the type clearly (`var items = new List<string>();`), and write the explicit type when readability needs it (`decimal total = CalculateTotal();`).

## Common mistakes

- **Forgetting the `m` suffix on `decimal` literals.** Writing `decimal price = 3.00;` fails with `error CS0664: Literal of type double cannot be implicitly converted to type 'decimal'; use an 'M' suffix to create a literal of this type`. Always write `3.00m`.
- **Declaring `var` without an initial value.** Writing `var x; x = 5;` fails with `error CS0818: Implicitly-typed variables must be initialized`. Write `int x; x = 5;` or `var x = 5;`.
- **Using single quotes for strings or double quotes for `char`.** A `char` uses `'M'`, while a `string` uses `"M"`.

## Recap

- C# checks every variable's type at compile time before your program runs.
- Use `int` for counts, `double` for scientific or measured numbers, and `decimal` (`m` suffix) for money.
- `bool`, `char`, and `string` cover true/false flags, single characters, and text.
- `var` infers the exact compile-time type from the initializer; it is still strongly typed.

**You now know the core C# built-in types.** Next, lesson 2.2 shows what happens in memory when you copy a value type versus a reference type.
