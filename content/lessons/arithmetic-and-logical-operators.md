---
slug: arithmetic-and-logical-operators
title: "Arithmetic, Logical, and Short-Circuit Operators"
topic: syntax-and-types
kind: concept
summary: "Evaluate expressions using arithmetic, comparison, and short-circuiting boolean operators."
tags:
  - operators
  - logic
  - boolean
  - evaluation
related:
  - if-else-and-ternary
  - switch-statements-and-expressions
  - loops-and-iteration
---

> **In one line:** Compute values using standard arithmetic operators and short-circuiting logical operators.

## The idea

C# provides standard arithmetic and logical operators to evaluate expressions. While most operators behave as expected, subtle traps exist in integer division and boolean evaluation.

When dividing two integers, C# performs **integer division**, discarding any fractional remainder. To obtain a fractional result, at least one operand must be a floating-point type.
Furthermore, modern C# evaluates logical conditions using **short-circuit evaluation**:
- `&&` (AND): If the left side is `false`, the right side is never evaluated.
- `||` (OR): If the left side is `true`, the right side is never evaluated.

| Operator | Meaning | Example | Result |
|---|---|---|---|
| `+`, `-`, `*` | Standard arithmetic | `5 * 2` | `10` |
| `/` (integers) | Integer division (truncates fraction) | `7 / 2` | `3` |
| `/` (floating) | Floating-point division | `7.0 / 2` | `3.5` |
| `%` | Modulo (remainder of division) | `7 % 2` | `1` |
| `&&`, `||` | Short-circuit logical AND / OR | `valid && hasAccess` | Boolean |

> **Tip:** Take advantage of short-circuit evaluation for safe null checks: `user != null && user.IsActive` will never throw a `NullReferenceException` because the right side is skipped if `user` is null.

## See it

Observe integer division and short-circuit logic in action:

```csharp
// Pitfall: integer division yields an integer
int sum = 7;
int count = 2;
double wrongAvg = sum / count;       // 3.0 (7 / 2 is 3, then converted to double)
double rightAvg = (double)sum / count; // 3.5 (7.0 / 2 is 3.5)

// Safe short-circuit evaluation
string? text = null;
if (text != null && text.Length > 0)
{
    Console.WriteLine("Has content");
}
```

The expression `text.Length` is never reached when `text` is null, preventing runtime faults.

## Go deeper

C# also provides compound assignment operators (`+=`, `-=`, `*=`, `/=`, `%=`) and null-coalescing assignment (`??=`). In C# 14, compound assignments can be defined on user types with custom operators, and null-conditional assignment allows updating properties conditionally on non-null targets.

Static typing in C# provides rigorous memory safety by guaranteeing that data representations conform strictly to declared types before execution begins. When expressions are evaluated, the C# compiler validates variable lifetimes, prevents invalid conversions, and generates compact IL byte streams. By combining static typing with zero-cost abstractions, .NET applications maintain high runtime throughput without compromising programmer productivity or architectural clarity.

Static typing in C# provides rigorous memory safety by guaranteeing that data representations conform strictly to declared types before execution begins. When expressions are evaluated, the C# compiler validates variable lifetimes, prevents invalid conversions, and generates compact IL byte streams. By combining static typing with zero-cost abstractions, .NET applications maintain high runtime throughput without compromising programmer productivity or architectural clarity.

## Watch out

- Dividing two integers always performs integer truncation; cast at least one operand to double to preserve decimals.
- Do not use single & or | for boolean conditions unless you specifically intend to disable short-circuiting.

## Remember

- Integer division in C# truncates the decimal remainder toward zero.
- Logical && and || operators short-circuit, skipping right-hand evaluation when possible.
- Modulo (%) calculates the integer remainder of division.
