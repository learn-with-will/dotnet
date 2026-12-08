---
slug: operators-and-conditionals
title: "Operators and conditionals"
topic: control-flow
kind: concept
summary: "Use arithmetic, comparison, and short-circuit boolean operators, plus if/else and the ternary operator to branch café logic."
goal: "Combine C# arithmetic and logical operators safely and write clear if/else and ternary branches."
requires: [string-formatting-and-builder]
aliases: [arithmetic-and-logical-operators, if-else-and-ternary]
api: ["&& / ||", "?:", "if / else"]
tags: [operators, conditionals, control-flow, bool]
related: [switch-expressions, built-in-types]
---
## Why you need it

> **Key idea:** Conditionals let Corner Café react to **real rules**—applying member discounts, blocking out-of-stock orders, and calculating split packs.

A flat script prints the same receipt every time. Real café software makes decisions based on cup counts, loyalty points, and customer choices.

## Arithmetic and comparison operators

> **Key idea:** Dividing two `int` values in C# performs **integer division**, discarding the remainder.

Watch `5 / 2`: both numbers are `int`, so C# returns `2` instead of `2.5`. Make one operand `2.0` (a `double`) or `2m` (`decimal`) when you want fractions.

| Operator | Meaning | Café Example | Result |
|---|---|---|---|
| `/`, `%` | Division and remainder | `5 / 2`, `5 % 2` | `2` and `1` |
| `==`, `!=` | Equal, not equal | `size == "L"` | `bool` |
| `<`, `<=`, `>`, `>=` | Numeric ordering | `points >= 100` | `bool` |
| `&&`, `\|\|`, `!` | Logical AND, OR, NOT | `isMember && points >= 100` | `bool` |

> **Short-circuiting:** skipping the right side of `&&` or `||` when the left side already decides the result.

Because `&&` short-circuits, `drink != null && drink.Length > 0` stops safely if `drink` is `null` and never crashes on `.Length`.

## Branching with `if`, `else`, and `?:`

> **Key idea:** Every C# condition must evaluate to a strict **`bool`**—numbers and strings are never "truthy."

> **You might think:** In C#, `if (cups)` works like JavaScript or Python and means "if `cups` is non-zero."
>
> **Actually:** C# refuses implicit truthiness. You must write an explicit comparison such as `if (cups > 0)`.

For a simple two-way value choice, the **ternary operator** `condition ? whenTrue : whenFalse` keeps assignments concise:

```csharp
// Program.cs
int cups = 5;
int packSize = 2;
Console.WriteLine($"Integer division: {cups / packSize}, Remainder: {cups % packSize}");
Console.WriteLine($"Exact division: {cups / 2.0}");

bool isMember = true;
int points = 120;
if (isMember && points >= 100)
{
    Console.WriteLine("Free espresso unlocked!");
}
else if (isMember)
{
    Console.WriteLine($"Need {100 - points} more points.");
}
else
{
    Console.WriteLine("Join rewards for free drinks.");
}

decimal price = isMember ? 3.50m : 4.00m;
Console.WriteLine($"Member price: ${price:F2}");
```

**Result:**

```text
Integer division: 2, Remainder: 1
Exact division: 2.5
Free espresso unlocked!
Member price: $3.50
```

## Common mistakes

- **Passing an `int` directly to `if (...)`.** Writing `if (cups)` fails with `error CS0029: Cannot implicitly convert type 'int' to 'bool'`. Write `if (cups > 0)`.
- **Using `=` instead of `==` inside a condition.** `=` assigns a value, while `==` compares two values. C# usually catches `if (cups = 3)` as `CS0029`.
- **Dividing two integers expecting decimals.** `5 / 2` evaluates to `2`, even when assigned to a `decimal`. Write `5m / 2` to get `2.5m`.

## Recap

- Integer division (`5 / 2`) drops the remainder; use `%` for the remainder or `m`/`.0` for fractional results.
- `&&` and `||` short-circuit from left to right when the outcome is already known.
- C# `if` conditions require an explicit `bool` expression—there is no implicit truthiness.
- Use `condition ? a : b` for concise two-branch value selection.

**You now know how C# operators and `if` branches work.** Next, lesson 4.2 replaces long `else if` chains with `switch` expressions.
