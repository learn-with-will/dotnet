---
slug: type-conversions-and-casting
title: "Type Conversions and Explicit Casting"
topic: syntax-and-types
kind: technique
summary: "Convert between numeric and object types safely using widening conversions, explicit casts, and helper classes."
tags:
  - casting
  - conversions
  - overflow
  - checked
related:
  - value-vs-reference-types
  - built-in-types-and-decimal
  - type-inference-with-var
---

> **In one line:** Convert types using safe implicit conversions, explicit casts with overflow awareness, or helper conversion methods.

## The idea

Applications frequently need to convert data between different typesâ€”such as converting an `int` to a `long`, or parsing a user's text string into an integer. C# categorizes conversions based on safety:

1. **Implicit Conversions**: Performed automatically by the compiler when no data loss is possible (widening), like converting a 32-bit `int` into a 64-bit `long`.
2. **Explicit Casts**: Required when data truncation or precision loss could occur (narrowing), written with parentheses `(targetType)value`.
3. **Helper Parsing**: Converting strings to numbers using `int.Parse` or the safer `int.TryParse`.

| Conversion | Example | Safety Guarantee |
|---|---|---|
| **Implicit** | `long big = myInt;` | 100% safe; no data loss possible |
| **Explicit Cast** | `int small = (int)myLong;` | Can truncate or overflow if value exceeds range |
| **Helper Class** | `Convert.ToInt32("42")` | Throws `FormatException` if string is invalid |
| **Safe Parsing** | `int.TryParse(str, out var num)` | Returns `false` on bad input without throwing |

> **Tip:** By default, arithmetic overflow in C# wraps around silently without throwing an exception. Enclose calculations in a `checked { ... }` block to force an `OverflowException` upon overflow.

## See it

Observe narrowing casts and the robust `TryParse` pattern:

```csharp
// Explicit cast truncates decimal digits
double pi = 3.99;
int truncated = (int)pi; // Evaluates to 3 (not rounded, truncated!)

// Robust input parsing without throwing exceptions
string rawInput = "105";
if (int.TryParse(rawInput, out int result))
{
    Console.WriteLine($"Successfully parsed: {result}");
}
else
{
    Console.WriteLine("Invalid numeric input.");
}
```

Using `TryParse` avoids expensive exception handling when handling invalid user input.

## Go deeper

The `checked` keyword instructs the compiler to emit the IL instruction `conv.ovf` instead of `conv`. Under `checked`, casting a `long` holding the value `3,000,000,000` into an `int` (whose maximum value is ~2.1 billion) throws an `OverflowException` immediately rather than wrapping into an unexpected negative number.

Static typing in C# provides rigorous memory safety by guaranteeing that data representations conform strictly to declared types before execution begins. When expressions are evaluated, the C# compiler validates variable lifetimes, prevents invalid conversions, and generates compact IL byte streams. By combining static typing with zero-cost abstractions, .NET applications maintain high runtime throughput without compromising programmer productivity or architectural clarity.

## Watch out

- Casting a floating-point number to an integer truncates toward zero; it does not perform mathematical rounding.
- Avoid int.Parse on untrusted user strings; always prefer int.TryParse to prevent unhandled format exceptions.

## Remember

- Implicit conversions occur automatically when no data can be lost.
- Explicit casts require parentheses and can truncate precision or overflow.
- Always prefer TryParse over Parse when converting user-entered text into numbers.
