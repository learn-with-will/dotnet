---
slug: project-menu-tracker
title: "Project: the menu and stock tracker"
topic: collections
kind: build
summary: "Build a Corner Café menu and inventory tracker using case-insensitive Dictionaries, Lists, and control flow."
goal: "Write a C# program that looks up drink prices, decrements stock safely, logs sold items, and prints total revenue."
requires: [dictionaries-and-sets]
aliases: []
tags: [project, dictionary, list, collections]
related: [dictionaries-and-sets, loops-and-iteration-guide]
---
## What you'll build

> **Key idea:** Combine **case-insensitive dictionaries**, a **`List<string>`** log, and **`TryGetValue`** to process orders without crashing.

A standalone C# program `MenuTracker.cs` that processes a batch of customer drink requests against live stock counts:

```text
Sold espresso ($3.00)
Sold oat latte ($4.75)
Unavailable: oat latte
Unavailable: matcha
Sold mocha ($5.25)
Total cups: 3, Revenue: $13.00
```

- Prices and stock live in case-insensitive `Dictionary` collections (`StringComparer.OrdinalIgnoreCase`).
- Sold drinks are recorded in a `List<string>` while running revenue stays exact in `decimal`.
- Out-of-stock or unknown items print `Unavailable: <name>` instead of throwing `KeyNotFoundException`.

## Steps

**Step 1. Create the menu and stock dictionaries.** Create `MenuTracker.cs` with two `Dictionary` instances using `StringComparer.OrdinalIgnoreCase`:
- `menu`: `"Espresso"` (`3.00m`), `"Oat Latte"` (`4.75m`), `"Mocha"` (`5.25m`).
- `stock`: `"Espresso"` (`3`), `"Oat Latte"` (`1`), `"Mocha"` (`2`).

**Step 2. Define incoming requests and tracking variables.** Create a `string[] requests` array with `["espresso", "oat latte", "oat latte", "matcha", "mocha"]`, a `List<string> sold = [];`, and `decimal revenue = 0m;`.

**Step 3. Process each request with `TryGetValue`.** Inside a `foreach` loop, call `stock.TryGetValue(drink, out int left) && left > 0`. When true, decrement `stock[drink]`, add `drink` to `sold`, add `menu[drink]` to `revenue`, and print `Sold {drink} (${menu[drink]:F2})`. Otherwise print `Unavailable: {drink}`.

**Step 4. Print the summary.** After the loop, print `Total cups: {sold.Count}, Revenue: ${revenue:F2}`.

## Check your work

1. Run `dotnet run MenuTracker.cs`.
2. Confirm the first `"oat latte"` sells, while the second prints `Unavailable: oat latte` because stock started at `1`.
3. Confirm `"matcha"` prints `Unavailable: matcha` without throwing `KeyNotFoundException`.
4. Confirm total cups is `3` and revenue is `$13.00`.

## Solution

```csharp
// MenuTracker.cs
var cmp = StringComparer.OrdinalIgnoreCase;
var menu = new Dictionary<string, decimal>(cmp)
    { ["Espresso"] = 3.00m, ["Oat Latte"] = 4.75m, ["Mocha"] = 5.25m };
var stock = new Dictionary<string, int>(cmp)
    { ["Espresso"] = 3, ["Oat Latte"] = 1, ["Mocha"] = 2 };

string[] requests = ["espresso", "oat latte", "oat latte", "matcha", "mocha"];
List<string> sold = [];
decimal revenue = 0m;

foreach (string drink in requests)
{
    if (stock.TryGetValue(drink, out int left) && left > 0)
    {
        stock[drink] = left - 1;
        sold.Add(drink);
        revenue += menu[drink];
        Console.WriteLine($"Sold {drink} (${menu[drink]:F2})");
    }
    else Console.WriteLine($"Unavailable: {drink}");
}
Console.WriteLine($"Total cups: {sold.Count}, Revenue: ${revenue:F2}");
```

Notice how all the logic sits inside top-level statements right now. Chapter 6 breaks repeated tasks like pricing and stock checks into clean, reusable methods.

## Recap

- `StringComparer.OrdinalIgnoreCase` makes string dictionary keys match regardless of input casing.
- `TryGetValue` handles unknown menu names without throwing `KeyNotFoundException`.
- Combining `Dictionary`, `List<T>`, `decimal`, and `foreach` lets you track real inventory cleanly.

**You have finished chapter 5.** Next, chapter 6 organizes code into reusable methods and builds the Corner Café order calculator CLI.
