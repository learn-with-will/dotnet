---
slug: project-receipt-formatter
title: "Project: the café receipt formatter"
topic: strings-and-text
kind: build
summary: "Build a Corner Café receipt program using exact decimal prices and aligned string interpolation columns."
goal: "Write a standalone C# program that computes exact decimal totals and prints a neatly aligned 30-character café receipt."
requires: [string-formatting-and-builder]
aliases: []
tags: [project, decimal, strings, formatting]
related: [built-in-types, string-formatting-and-builder]
---
## What you'll build

> **Key idea:** Combine **exact `decimal` arithmetic** with **aligned string interpolation** to print a real receipt.

A standalone file-based C# app `Receipt.cs` for Corner Café that prints a 30-character-wide itemized receipt:

```text
==============================
         CORNER CAFÉ
==============================
Espresso        x2  $    6.00
Oat Latte       x1  $    4.75
Mocha           x1  $    5.25
------------------------------
Subtotal            $   16.00
Tax (8%)            $    1.28
TOTAL               $   17.28
==============================
```

- Every price and tax calculation uses `decimal` with `m` literals so totals never drift.
- The header is centered inside 30 characters, drink names are left-aligned, and dollar totals align vertically.
- Tax rounds cleanly to the nearest cent with `Math.Round(..., 2, MidpointRounding.AwayFromZero)`.

## Steps

**Step 1. Define the tax rate and three drinks.** Create `Receipt.cs`. Set `decimal taxRate = 0.08m;` and store three drinks with quantities and `decimal` unit prices:
- Espresso: quantity `2`, price `3.00m`
- Oat Latte: quantity `1`, price `4.75m`
- Mocha: quantity `1`, price `5.25m`

**Step 2. Compute line totals, subtotal, tax, and grand total.** Multiply each price by its quantity, sum them into `subtotal`, compute `tax = Math.Round(subtotal * taxRate, 2, MidpointRounding.AwayFromZero);`, and compute `total = subtotal + tax;`.

**Step 3. Print the header.** Print a 30-character `=` divider with `new string('=', 30)`, then `$"{"CORNER CAFÉ",20}"` to center the 11-character title, then another divider.

**Step 4. Print the itemized lines and totals.** Format each drink with `{name,-15} x{qty}  ${line,8:F2}`. Add a `new string('-', 30)` line, then print `Subtotal`, `Tax (8%)`, and `TOTAL` with `{label,-20}${amount,9:F2}`.

## Check your work

1. Run `dotnet run Receipt.cs` in your terminal.
2. Confirm the subtotal is `$16.00`, tax is `$1.28`, and total is `$17.28`.
3. Change Espresso's quantity to `3` and confirm the subtotal becomes `$19.00`, tax becomes `$1.52`, and total becomes `$20.52`.
4. Verify that every dollar column lines up vertically on the decimal point.

## Solution

```csharp
// Receipt.cs
decimal taxRate = 0.08m;
string d1Name = "Espresso"; int d1Qty = 2; decimal d1Price = 3.00m;
string d2Name = "Oat Latte"; int d2Qty = 1; decimal d2Price = 4.75m;
string d3Name = "Mocha"; int d3Qty = 1; decimal d3Price = 5.25m;

decimal l1 = d1Price * d1Qty;
decimal l2 = d2Price * d2Qty;
decimal l3 = d3Price * d3Qty;
decimal subtotal = l1 + l2 + l3;
decimal tax = Math.Round(subtotal * taxRate, 2, MidpointRounding.AwayFromZero);
decimal total = subtotal + tax;

Console.WriteLine(new string('=', 30));
Console.WriteLine($"{"CORNER CAFÉ",20}");
Console.WriteLine(new string('=', 30));
Console.WriteLine($"{d1Name,-15} x{d1Qty}  ${l1,8:F2}");
Console.WriteLine($"{d2Name,-15} x{d2Qty}  ${l2,8:F2}");
Console.WriteLine($"{d3Name,-15} x{d3Qty}  ${l3,8:F2}");
Console.WriteLine(new string('-', 30));
Console.WriteLine($"{"Subtotal",-20}${subtotal,9:F2}");
Console.WriteLine($"{"Tax (8%)",-20}${tax,9:F2}");
Console.WriteLine($"{"TOTAL",-20}${total,9:F2}");
Console.WriteLine(new string('=', 30));
```

Notice how repeating `d1`, `d2`, and `d3` variables gets clumsy once an order has ten drinks. Chapters 4 and 5 introduce loops and collections so your code handles any order size cleanly.

## Recap

- `decimal` literals (`m`) keep prices and tax exact to the cent.
- `Math.Round(..., 2, MidpointRounding.AwayFromZero)` rounds half-cents predictably on receipts.
- Interpolation alignment (`-15`, `8:F2`) produces crisp terminal columns.

**You have finished chapter 3.** Next, chapter 4 introduces C# operators, conditionals, `switch` expressions, and loops.
