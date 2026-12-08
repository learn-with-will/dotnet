---
slug: method-parameters
title: "Parameters: defaults, ref, out and params"
topic: methods-basics
kind: task
summary: "Pass optional and named arguments, return multiple values with out, modify variables with ref, and accept variable inputs with params."
goal: "Design flexible C# method signatures using optional defaults, named arguments, ref/out/in modifiers, and C# 13 params collections."
requires: [declaring-methods]
aliases: [optional-and-named-arguments, passing-by-reference]
api: ["ref / out / in", "params ReadOnlySpan<T>"]
tags: [methods, parameters, out, ref, params]
related: [declaring-methods, project-cafe-order-cli]
---
## Why you need it

> **Key idea:** Good parameter choices make methods **hard to misuse** and easy to read at the call site.

At Corner Café, most lattes come in medium size with whole milk. Sometimes a barista overrides just the milk, scans an unknown promo code, or rings up ten drinks in one call.

If a method forces callers to pass every setting manually, simple calls become noisy. C# gives you default values, named arguments, `out`/`ref`/`in` modifiers, and `params` collections to keep signatures clean.

> **Parameter:** a variable declared in a method's signature that receives an input value.

> **Argument:** the actual value passed into a method when you call it.

## Optional and named arguments

> **Key idea:** Give common parameters **default values**, and use **named arguments** to skip defaults or clarify flags.

Optional parameters must appear after all required parameters. Callers can pass arguments by position or by name (`milk: "oat"`).

```csharp
// Program.cs
static string MakeLabel(string drink, string size = "M", string milk = "whole")
    => $"{size} {drink} ({milk} milk)";

Console.WriteLine(MakeLabel("Latte"));
Console.WriteLine(MakeLabel("Latte", "L", "oat"));
Console.WriteLine(MakeLabel("Latte", milk: "oat"));
```

**Result:**

```text
M Latte (whole milk)
L Latte (oat milk)
M Latte (oat milk)
```

Named arguments shine when you pass numbers or booleans, because `ApplyDiscount("Mocha", discount: 1.00m)` reads far better than `ApplyDiscount("Mocha", 1.00m)`.

## Passing by reference: `ref`, `out` and `in`

> **Key idea:** Normally C# passes arguments by value; `ref`, `out`, and `in` pass a **direct reference** to the caller's variable.

> **You might think:** Adding `ref` or `out` is only a performance trick for huge objects.
>
> **Actually:** For small values, `out` lets a method report success (`bool`) while also handing back a parsed or computed result—the `TryParse` pattern used across .NET.

| Modifier | Caller initializes first? | Method must assign? | Purpose |
|---|---|---|---|
| `(none)` | Yes | Optional (local copy) | Standard read-only input copy |
| `out` | No | **Yes**, before returning | Return extra outputs (`Try...` pattern) |
| `ref` | **Yes** | Optional (can read & write) | Mutate the caller's variable in place |
| `in` | **Yes** | Forbidden (read-only) | Avoid copying large `struct` values |

```csharp
// Program.cs
static bool TryApplyDiscount(decimal total, string code, out decimal finalTotal)
{
    if (code == "CAFE10")
    {
        finalTotal = total * 0.90m;
        return true;
    }
    finalTotal = total;
    return false;
}

if (TryApplyDiscount(10.00m, "CAFE10", out decimal discounted))
{
    Console.WriteLine($"After discount: ${discounted:F2}");
}
```

**Result:**

```text
After discount: $9.00
```

Notice `out decimal discounted` declares the variable right inside the call. Both `out` and `ref` require writing the modifier at the call site too, so callers see clearly that a variable may change.

## Variable argument counts with `params`

> **Key idea:** Put **`params`** on the last parameter so callers can pass any comma-separated list of values.

Since **C# 13**, `params` works with modern collection types like `ReadOnlySpan<T>` and `List<T>`, not only arrays. Using `params ReadOnlySpan<decimal>` lets the compiler pass small lists without allocating an array on the heap.

```csharp
// Program.cs
static decimal SumOrder(string customer, params ReadOnlySpan<decimal> prices)
{
    decimal total = 0m;
    foreach (decimal price in prices) total += price;
    Console.WriteLine($"{customer}: {prices.Length} items");
    return total;
}

Console.WriteLine($"Total: ${SumOrder("Maya", 3.00m, 4.50m, 4.75m):F2}");
```

**Result:**

```text
Maya: 3 items
Total: $12.25
```

## Try it

**Step 1.** Put this complete example into `ParamsDemo.cs` and run `dotnet run ParamsDemo.cs`:

```csharp
// ParamsDemo.cs
static bool TryTotal(out decimal total, string size = "M", params ReadOnlySpan<decimal> prices)
{
    total = 0m;
    foreach (decimal p in prices) total += p;
    if (size == "L") total += 0.75m * prices.Length;
    return prices.Length > 0;
}

if (TryTotal(out decimal due, "L", 3.00m, 4.50m))
{
    Console.WriteLine($"Order due: ${due:F2}");
}
```

**Result:**

```text
Order due: $9.00
```

**Step 2.** Call `TryTotal` again with no prices (`TryTotal(out decimal emptyDue)`) and verify it returns `false`.

## Common mistakes

- **Putting a required parameter after an optional one.** Writing `static string MakeLabel(string size = "M", string drink)` fails with `error CS1737: Optional parameters must appear after all required parameters`. Put required parameters first.
- **Forgetting to assign an `out` parameter.** Leaving `finalTotal` unassigned before returning triggers `error CS0177: The out parameter 'finalTotal' must be assigned to before control leaves the current method`. Assign every path.
- **Passing an unassigned variable to `ref`.** Calling `AddFee(ref total)` before initializing `total` fails with `error CS0165: Use of unassigned local variable 'total'`. Use `out` when the method sets the initial value.
- **Putting an unnamed argument after an out-of-position named argument.** Calling `Label(milk: "oat", "Latte")` fails with `error CS8323: Named argument 'milk' is used out-of-position but is followed by an unnamed argument`. Keep positional arguments before out-of-order named ones.

## Recap

- Put required parameters first, followed by optional defaults and an optional `params` parameter last.
- Use named arguments to skip defaults or make boolean and numeric arguments readable.
- Use `out` to return extra values alongside a `bool` status, `ref` to modify an existing variable, and `in` for read-only references.
- Use `params ReadOnlySpan<T>` (C# 13+) for zero-overhead variable-length argument lists.

**You now know how to design flexible C# method parameters.** Next, lesson 6.3 puts chapters 1–6 together in the Corner Café order calculator CLI.
