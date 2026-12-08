---
slug: delegates-and-lambdas
title: "Delegates, Action, Func and lambdas"
topic: generics-and-delegates
kind: task
summary: "Pass functions as values using built-in Action and Func delegates, write concise lambdas, and avoid loop closure traps."
goal: "Use Action and Func delegates with lambda expressions and capture outer variables safely without loop-closure bugs."
requires: [generics-and-constraints]
aliases: [delegates-as-type-safe-pointers, built-in-action-and-func, lambda-expressions-and-closures]
api: ["Func<T>", "Action<T>", "=>"]
tags: [delegates, lambdas, closures, func, action]
related: [generics-and-constraints, events-and-extensions]
---
## Why you need it

> **Key idea:** **`Action`** and **`Func`** let you pass behavior—like a tax formula or log callback—directly into another method.

Corner Café wants one checkout routine that accepts custom discount rules or logger callbacks without creating a whole new interface hierarchy for every one-line rule.

## Delegates, `Action`, and `Func`

> **Delegate:** a type-safe object that holds a reference to a method with a matching parameter list and return type.

Instead of declaring custom `delegate` types for everyday signatures, .NET provides built-in generic delegates:

| Built-in Delegate | Signature | Example |
|---|---|---|
| `Action` / `Action<T>` | Returns `void`, up to 16 inputs | `Action<string> log = msg => Console.WriteLine(msg);` |
| `Func<T, TResult>` | Last type is the return type | `Func<decimal, decimal> tax = x => x * 1.08m;` |
| `Predicate<T>` | Returns `bool` for one `T` | Used by `List<T>.FindAll(p => ...)` |

## Lambdas and closures

> **Lambda expression:** an inline anonymous function written with `=>` (such as `price => price * 0.9m`) that binds to a delegate or expression tree.

> **Closure:** a lambda that captures and remembers variables from its enclosing scope, even after that outer scope finishes.

```csharp
// Program.cs
Func<decimal, decimal> addTax = amount => Math.Round(amount * 1.08m, 2);
Action<string> announce = msg => Console.WriteLine($"[Barista] {msg}");

announce($"Total with tax: ${addTax(10.00m):F2}");

decimal discount = 0.50m;
Func<decimal, decimal> applyDiscount = price => Math.Max(0m, price - discount);
Console.WriteLine($"After discount: ${applyDiscount(4.75m):F2}");
```

**Result:**

```text
[Barista] Total with tax: $10.80
After discount: $4.25
```

> **You might think:** Capturing a `for` loop variable `i` inside `actions.Add(() => i)` saves `1`, `2`, `3`.
>
> **Actually:** Because all three lambdas close over the **same** `i` variable, they all print `4` after the loop ends! Copy `i` into a local variable inside the loop body (`int copy = i;`) so each lambda captures its own copy.

```csharp
// LoopClosure.cs
List<Func<int>> actions = [];
for (int i = 1; i <= 3; i++)
{
    int copy = i;
    actions.Add(() => copy);
}

Console.WriteLine($"Captured copies: {string.Join(", ", actions.Select(f => f()))}");
```

**Result:**

```text
Captured copies: 1, 2, 3
```

## Try it

**Step 1.** Create `PricingPipeline.cs` and run `dotnet run PricingPipeline.cs`:

```csharp
// PricingPipeline.cs
decimal Checkout(decimal price, Func<decimal, decimal> discountRule, Action<string> log)
{
    decimal updated = discountRule(price);
    log($"Charged ${updated:F2}");
    return updated;
}

Checkout(5.00m, p => p * 0.85m, msg => Console.WriteLine(msg));
```

**Result:**

```text
Charged $4.25
```

**Step 2.** Pass a different lambda `p => p - 1.00m` and confirm it prints `Charged $4.00`.

## Common mistakes

- **Putting the return type first in `Func<...>`.** In `Func<int, string>`, `int` is the input parameter and `string` is the **last** type (the return type).
- **Capturing a `for` loop counter directly.** Every lambda shares the mutated `i` variable after the loop exits. Copy `int copy = i;` inside the loop body.
- **Assigning a multi-parameter lambda without parentheses.** One parameter can omit parentheses (`p => p * 2`), while zero (`() => ...`) or two (`(a, b) => ...`) require parentheses.

## Recap

- Delegates hold type-safe references to methods; reach for `Action<...>` (`void`) and `Func<..., TResult>` (value-returning) first.
- Lambdas (`x => ...`) provide concise inline functions that plug straight into LINQ and callbacks.
- Lambdas form closures over captured outer variables—copy `for` loop counters into a fresh local variable inside the loop body.

**You now know delegates, `Action`, `Func`, and closures.** Next, lesson 10.3 explores `.NET` events and **C# 14 extension members**.
