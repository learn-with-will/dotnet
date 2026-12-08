---
slug: project-cafe-order-cli
title: "Project: Corner Café order calculator"
topic: methods-basics
kind: build
summary: "Build a Corner Café order calculator in C# combining Dictionaries, switch sizing, optional arguments, and out parameters."
goal: "Build a modular C# console calculator that validates menu orders, applies promo codes with out, and totals tax."
requires: [method-parameters]
aliases: []
tags: [project, methods, dictionary, cli]
related: [declaring-methods, method-parameters]
---
## What you'll build

> **Key idea:** Combine **dictionaries**, **optional parameters**, and an **`out` flag** into a clean Corner Café order calculator.

A standalone C# program `OrderCalc.cs` that prices multi-drink orders, applies size upcharges and promo codes, and prints a final total:

```text
M espresso x2 = $6.00
L oat latte x1 = $5.50
Unknown: matcha
Promo: True | Subtotal: $10.35, Tax: $0.83, Total: $11.18
```

- `AddDrink` looks up each drink safely with `TryGetValue`, defaults to `"M"` size, and adds `$0.75m` for `"L"`.
- `ApplyPromo` applies a 10% `"CAFE10"` discount and sets `out bool applied` so the caller knows whether a promo matched.
- Unknown drinks print a friendly warning and return `0m` without crashing.

## Steps

**Step 1. Build the case-insensitive menu dictionary.** Create `OrderCalc.cs`. Initialize a `Dictionary<string, decimal>` with `StringComparer.OrdinalIgnoreCase` holding `"Espresso"` (`3.00m`), `"Oat Latte"` (`4.75m`), and `"Mocha"` (`5.25m`).

**Step 2. Write `AddDrink` with an optional `size` parameter.** Give `AddDrink` the signature `(Dictionary<string, decimal> menu, string name, int qty, string size = "M")`. Use `TryGetValue`; if missing, print `Unknown: {name}` and return `0m`. Otherwise add `0.75m` when `size == "L"`, multiply by `qty`, print the line, and return the amount.

**Step 3. Write `ApplyPromo` with an `out bool applied` parameter.** Set `applied = code == "CAFE10";`. Return `Math.Round(amount * 0.90m, 2, MidpointRounding.AwayFromZero)` when true, or `amount` unchanged when false.

**Step 4. Total the order and print tax.** Sum two `"espresso"` (`M`), one `"oat latte"` (`L`), and one `"matcha"` (`M`). Pass the subtotal through `ApplyPromo`, compute 8% tax, and print the summary.

## Check your work

1. Run `dotnet run OrderCalc.cs`.
2. Confirm `"espresso"` x2 prints `$6.00`, `"L oat latte"` x1 prints `$5.50`, and `"matcha"` prints `Unknown: matcha`.
3. Confirm `Promo: True | Subtotal: $10.35, Tax: $0.83, Total: $11.18`.
4. Change `"CAFE10"` to `"NONE"` and verify `Promo: False` with subtotal `$11.50`.

## Solution

```csharp
// OrderCalc.cs
var menu = new Dictionary<string, decimal>(StringComparer.OrdinalIgnoreCase)
    { ["Espresso"] = 3.00m, ["Oat Latte"] = 4.75m, ["Mocha"] = 5.25m };

decimal subtotal = AddDrink(menu, "espresso", 2)
    + AddDrink(menu, "oat latte", 1, size: "L")
    + AddDrink(menu, "matcha", 1);

decimal finalTotal = ApplyPromo(subtotal, "CAFE10", out bool applied);
decimal tax = Math.Round(finalTotal * 0.08m, 2, MidpointRounding.AwayFromZero);
Console.WriteLine($"Promo: {applied} | Subtotal: ${finalTotal:F2}, Tax: ${tax:F2}, Total: ${finalTotal + tax:F2}");

static decimal AddDrink(Dictionary<string, decimal> menu, string name, int qty, string size = "M")
{
    if (!menu.TryGetValue(name, out decimal basePrice)) { Console.WriteLine($"Unknown: {name}"); return 0m; }
    decimal line = (basePrice + (size == "L" ? 0.75m : 0m)) * qty;
    Console.WriteLine($"{size} {name} x{qty} = ${line:F2}");
    return line;
}

static decimal ApplyPromo(decimal amount, string code, out bool applied)
{
    applied = code == "CAFE10";
    return applied ? Math.Round(amount * 0.90m, 2, MidpointRounding.AwayFromZero) : amount;
}
```

Notice how `menu`, drink names, and prices still float around separately as strings and dictionaries. Chapter 7 bundles a drink's data and behavior together using classes and properties.

## Recap

- Splitting `AddDrink` and `ApplyPromo` into focused methods keeps top-level order code short and readable.
- Optional and named arguments (`size: "L"`) keep common calls simple while allowing overrides.
- `out` parameters let a method return both a calculated value and a status boolean cleanly.

**You have finished chapter 6.** Next, chapter 7 introduces classes, properties (including C# 14's `field` keyword), constructors, and access modifiers.
