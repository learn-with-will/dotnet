---
slug: built-in-types-and-decimal
title: "Built-In Numeric Types and Decimal"
topic: syntax-and-types
kind: api
summary: "Use int and double for general numbers, and decimal to avoid floating-point rounding errors in financial data."
tags:
  - types
  - numeric
  - decimal
  - floating-point
related:
  - value-vs-reference-types
  - type-conversions-and-casting
  - arithmetic-and-logical-operators
---

> **In one line:** Use int and double for general computing, but always choose decimal for currency and accounting calculations.

## The idea

C# provides a rich suite of built-in numeric primitives. Choosing the correct type prevents mathematical inaccuracies, overflow crashes, and unnecessary memory consumption.

Computers represent standard floating-point numbers (`float` and `double`) using binary base-2 representation (IEEE 754). Because certain decimal fractions (like 0.1) cannot be represented cleanly in binary, rounding discrepancies accumulate. For financial calculations where every cent matters, C# provides the **`decimal`** type, a 128-bit floating-point type that uses base-10 mathematics.

| Type | Size | Precision | Typical Use Case |
|---|---|---|---|
| `int` | 32-bit | Range: ~ -2.1B to +2.1B | Default choice for counters, loops, and quantities |
| `long` | 64-bit | Range: ~ -9 quintillion to +9 quintillion | Large IDs, database primary keys |
| `double` | 64-bit | ~15–17 digits (base-2 binary) | Scientific computing, physics, graphics |
| `decimal` | 128-bit | 28–29 digits (base-10 decimal) | Financial data, currency, tax rates |
| `bool` | 8-bit | `true` or `false` | Conditional boolean state |

> **Tip:** Append the `m` or `M` literal suffix when writing decimal constants, like `19.99m`. Omitting the suffix causes the compiler to treat the number as a `double`.

## See it

Observe the dangerous rounding error of `double` compared to `decimal`:

```csharp
// Floating-point double introduces binary rounding inaccuracy
double d1 = 0.1;
double d2 = 0.2;
Console.WriteLine(d1 + d2 == 0.3); // False! (Evaluates to 0.30000000000000004)

// Decimal performs accurate base-10 arithmetic
decimal m1 = 0.1m;
decimal m2 = 0.2m;
Console.WriteLine(m1 + m2 == 0.3m); // True!
```

In financial software, using `double` results in balance discrepancies and calculation errors.

## Go deeper

While `decimal` offers absolute precision for financial numbers, it is significantly slower than `double`. Most CPUs contain dedicated hardware floating-point units (FPUs) that compute `double` operations in single CPU cycles, whereas `decimal` arithmetic is executed through software emulation routines inside the runtime. Reserve `decimal` for currency and billing where accuracy outranks raw computation speed.

Static typing in C# provides rigorous memory safety by guaranteeing that data representations conform strictly to declared types before execution begins. When expressions are evaluated, the C# compiler validates variable lifetimes, prevents invalid conversions, and generates compact IL byte streams. By combining static typing with zero-cost abstractions, .NET applications maintain high runtime throughput without compromising programmer productivity or architectural clarity.

## Watch out

- Never use float or double for money or invoices; binary rounding errors corrupt monetary balances.
- Always append the m suffix to decimal literals (e.g. 5.5m), otherwise the compiler flags a type mismatch with double.

## Remember

- int is the universal standard for whole integers; long is for high-range numbers.
- double provides fast binary floating-point calculations for scientific computations.
- decimal is a 128-bit base-10 type mandatory for financial, tax, and currency calculations.
