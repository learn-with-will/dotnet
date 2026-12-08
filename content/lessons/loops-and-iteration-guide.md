---
slug: loops-and-iteration-guide
title: "Loops and iteration"
topic: control-flow
kind: task
summary: "Repeat tasks and walk through café orders with foreach, for, while, do-while, break, and continue."
goal: "Pick the right C# loop for collections, counted steps, or open-ended conditions, and control flow with break and continue."
requires: [switch-expressions]
aliases: [loops-and-iteration]
api: ["foreach", "for", "while"]
tags: [loops, iteration, foreach, control-flow]
related: [switch-expressions, arrays-and-lists]
---
## Why you need it

> **Key idea:** Use **`foreach`** to visit every item, **`for`** when you need an index, and **`while`** when you wait for a condition to change.

Corner Café never hardcodes three drinks forever. You need loops to print every drink on a menu, number receipt lines, and keep brewing until stock hits zero.

## Choosing the right loop

> **Iteration:** repeating a block of code once for each item in a sequence or while a condition stays true.

| Loop | When to reach for it | Café Example |
|---|---|---|
| `foreach` | Visiting every item in a collection | Print every drink on the menu |
| `for` | You need the index (`i`) or a fixed count | Print numbered lines `1.`, `2.`, `3.` |
| `while` | Condition checked before each step | Brew cups while `stock > 0` |
| `do...while` | Body must run at least once | Prompt a cashier until valid input |

```csharp
// Program.cs
string[] menu = ["Espresso", "Latte", "Mocha", "Tea"];

for (int i = 0; i < menu.Length; i++)
{
    Console.WriteLine($"{i + 1}. {menu[i]}");
}

int stock = 2;
while (stock > 0)
{
    Console.WriteLine($"Brewing cup, remaining: {stock - 1}");
    stock--;
}
```

**Result:**

```text
1. Espresso
2. Latte
3. Mocha
4. Tea
Brewing cup, remaining: 1
Brewing cup, remaining: 0
```

## Skipping and stopping early: `continue` and `break`

> **Key idea:** **`continue`** jumps to the next iteration, while **`break`** exits the loop immediately.

```csharp
// Program.cs
string[] menu = ["Espresso", "Latte", "Mocha", "Tea"];

foreach (string drink in menu)
{
    if (drink == "Mocha") continue;
    if (drink == "Tea") break;
    Console.WriteLine($"Prep: {drink}");
}
```

**Result:**

```text
Prep: Espresso
Prep: Latte
```

> **You might think:** You can add or remove items inside a `foreach` loop over a list while iterating it.
>
> **Actually:** Modifying a collection during `foreach` throws `InvalidOperationException` at runtime. Loop backward with `for` or collect changes in a second list instead.

## Try it

**Step 1.** Create `BrewCounter.cs` and run `dotnet run BrewCounter.cs`:

```csharp
// BrewCounter.cs
string[] queue = ["Espresso", "Decaf", "Latte", "STOP", "Mocha"];

foreach (string item in queue)
{
    if (item == "Decaf") continue;
    if (item == "STOP") break;
    Console.WriteLine($"Steaming {item}...");
}
```

**Result:**

```text
Steaming Espresso...
Steaming Latte...
```

**Step 2.** Change `"STOP"` to `"Tea"` and verify `"Tea"` and `"Mocha"` both print.

## Common mistakes

- **Off-by-one loop bounds.** Writing `i <= menu.Length` in a `for` loop accesses one past the end and throws `IndexOutOfRangeException`. Always use `< menu.Length`.
- **Creating an infinite `while` loop.** Forgetting `stock--;` keeps `stock > 0` true forever. Make sure the loop condition advances toward stopping.
- **Confusing `break` and `continue`.** `continue` skips only the current item; `break` exits the entire loop right away.

## Recap

- Reach for `foreach` first when reading every item in an array or collection.
- Use `for (int i = 0; i < count; i++)` when you need the numeric index or a fixed step count.
- Use `while` (or `do...while` for at-least-once loops) when stopping depends on changing state.
- Use `continue` to skip one item and `break` to stop the loop early.

**You have finished chapter 4.** Next, chapter 5 stores whole café menus and customer orders in arrays, `List<T>`, `Dictionary<TKey, TValue>`, and `HashSet<T>`.
