---
slug: if-else-and-ternary
title: "Branching with if, else, and Ternary"
topic: syntax-and-types
kind: technique
summary: "Direct program execution through conditional branching blocks and concise ternary expressions."
tags:
  - if-else
  - ternary
  - conditionals
  - branching
related:
  - arithmetic-and-logical-operators
  - switch-statements-and-expressions
  - loops-and-iteration
---

> **In one line:** Control execution paths using if/else condition blocks and concise inline ternary conditional expressions.

## The idea

Decision making is fundamental to software logic. C# offers traditional **`if` / `else if` / `else`** statements for block-level branching, and the **ternary conditional operator (`? :`)** for concise expression-level assignments.

Conditions in C# must evaluate to an explicit boolean (`bool`). Unlike JavaScript, C, or Python, C# has no concept of "truthy" or "falsy" values; writing `if (count)` or `if (user)` results in a compilation error.

| Construct | Syntax | Primary Use Case |
|---|---|---|
| `if (condition)` | Single branch | Execute code only when condition is true |
| `if ... else` | Dual branch | Execute alternative code on failure |
| `if ... else if` | Multi-way branch | Test multiple sequential conditions |
| `condition ? a : b` | Ternary operator | Inline expression returning one of two values |

> **Tip:** Keep ternary expressions short and readable. If a ternary expression requires nesting (`a ? b : c ? d : e`), refactor it into an `if/else` or a modern `switch` expression.

## See it

Compare standard `if/else` branching with the ternary operator:

```csharp
int score = 85;

// Standard if/else branching
string grade;
if (score >= 90)
    grade = "A";
else if (score >= 80)
    grade = "B";
else
    grade = "C";

// Ternary conditional expression for concise inline assignment
string status = score >= 60 ? "Passed" : "Failed";
Console.WriteLine($"Score: {score}, Grade: {grade}, Status: {status}");
```

The ternary operator evaluates and returns a value inline without repetitive assignments.

## Go deeper

Always enclose `if` and `else` bodies in braces `{ }`, even for single-line statements. Omitting braces is a frequent source of serious production bugs (such as the famous Apple "goto fail" bug), where subsequent lines appear indented under the condition but actually execute unconditionally.

Static typing in C# provides rigorous memory safety by guaranteeing that data representations conform strictly to declared types before execution begins. When expressions are evaluated, the C# compiler validates variable lifetimes, prevents invalid conversions, and generates compact IL byte streams. By combining static typing with zero-cost abstractions, .NET applications maintain high runtime throughput without compromising programmer productivity or architectural clarity.

Static typing in C# provides rigorous memory safety by guaranteeing that data representations conform strictly to declared types before execution begins. When expressions are evaluated, the C# compiler validates variable lifetimes, prevents invalid conversions, and generates compact IL byte streams. By combining static typing with zero-cost abstractions, .NET applications maintain high runtime throughput without compromising programmer productivity or architectural clarity.

## Watch out

- Conditions must evaluate to a strict bool; numbers or object references cannot be treated as booleans.
- Avoid deeply nested ternary operators as they degrade code readability.

## Remember

- if, else if, and else provide structured multi-way execution branching.
- C# conditions require strict boolean expressions with no truthy/falsy coercion.
- The ternary conditional operator (? :) enables concise inline conditional assignments.
