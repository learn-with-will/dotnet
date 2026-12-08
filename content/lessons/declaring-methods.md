---
slug: declaring-methods
title: "Declaring methods and overloading"
topic: methods-basics
kind: task
summary: "Break C# logic into typed methods with return values, void actions, expression bodies, and method overloading on types."
goal: "Declare reusable C# methods with clear return types, write concise expression-bodied methods, and overload methods inside classes."
requires: [project-menu-tracker]
aliases: [method-declaration-and-returns, method-overloading-and-expression-bodied]
api: ["return", "void", "=>"]
tags: [methods, overloading, functions, basics]
related: [method-parameters, project-cafe-order-cli]
---
## Why you need it

> **Key idea:** Methods turn repeated café calculations into **named, reusable building blocks** with checked input and output types.

Copying the same tax calculation across five places in `Program.cs` invites typos. Putting that math into one `LineTotal` method lets you test it once and call it everywhere.

## Method signatures and return values

> **Method:** a named block of code inside a type or top-level file that accepts typed inputs and optionally returns a value.

Every method signature specifies a return type (`decimal` or `void`), a name (`LineTotal`), and typed parameters (`decimal unitPrice, int qty`). Use `void` when a method performs an action like printing and returns nothing.

For single-expression methods, an **expression-bodied method** (`=>`) skips the braces and `return` keyword:

```csharp
// Program.cs
static decimal LineTotal(decimal unitPrice, int qty)
{
    if (qty <= 0) return 0m;
    return unitPrice * qty;
}

static decimal LineTotalWithTax(decimal unitPrice, int qty, decimal taxRate)
    => LineTotal(unitPrice, qty) * (1m + taxRate);

static void PrintLine(string drink, decimal total)
    => Console.WriteLine($"{drink,-12} ${total,6:F2}");

PrintLine("Espresso", LineTotal(3.00m, 2));
PrintLine("Oat Latte", LineTotalWithTax(4.75m, 1, 0.08m));
```

**Result:**

```text
Espresso     $  6.00
Oat Latte    $  5.13
```

## Method overloading inside types

> **Method overloading:** defining two or more methods on the same type with the same name but different parameter lists.

> **You might think:** You can overload local functions directly inside top-level `Program.cs` statements.
>
> **Actually:** Local functions cannot share a name in the same scope (`CS0128`). Place overloaded methods inside a `class` or `struct` instead.

```csharp
// Receipt.cs
Console.WriteLine(Receipt.FormatLine("Espresso", 6.00m));
Console.WriteLine(Receipt.FormatLine("Oat Latte", 4.75m, "extra hot"));

class Receipt
{
    public static string FormatLine(string drink, decimal total)
        => $"{drink}: ${total:F2}";

    public static string FormatLine(string drink, decimal total, string note)
        => $"{drink}: ${total:F2} ({note})";
}
```

**Result:**

```text
Espresso: $6.00
Oat Latte: $4.75 (extra hot)
```

Notice the compiler picks the right overload from the argument count and types—you cannot overload methods that differ *only* by return type.

## Try it

**Step 1.** Create `PriceHelpers.cs` and run `dotnet run PriceHelpers.cs`:

```csharp
// PriceHelpers.cs
static decimal ComputeTax(decimal subtotal, decimal rate)
    => Math.Round(subtotal * rate, 2, MidpointRounding.AwayFromZero);

static decimal GrandTotal(decimal subtotal, decimal rate)
    => subtotal + ComputeTax(subtotal, rate);

Console.WriteLine($"Tax: ${ComputeTax(16.00m, 0.08m):F2}");
Console.WriteLine($"Total: ${GrandTotal(16.00m, 0.08m):F2}");
```

**Result:**

```text
Tax: $1.28
Total: $17.28
```

**Step 2.** Add a second `ComputeTax` test line with `$19.00m` and confirm it prints `$1.52` tax and `$20.52` total.

## Common mistakes

- **Missing a `return` on one branch.** A non-`void` method where an `if` branch skips `return` fails with `error CS0161: 'GetPrice(bool)': not all code paths return a value`. Return a value on every path.
- **Trying to overload local functions.** Writing two top-level `static` local functions named `FormatLine` fails with `error CS0128`. Move overloads into a `class` or `struct`.
- **Trying to overload solely by return type.** Two methods with the exact same name and parameter types will not compile, even if one returns `int` and one returns `decimal`.

## Recap

- Methods specify a return type (or `void`), a PascalCase name, and typed parameters.
- Every path in a non-`void` method must end with `return` (or `throw`).
- Single-expression methods can use `=>` syntax for readability.
- Method overloading works inside a class or struct when each overload differs in parameter count or types.

**You now know how to write and overload C# methods.** Next, lesson 6.2 covers optional defaults, named arguments, `ref`/`out`/`in`, and `params`.
