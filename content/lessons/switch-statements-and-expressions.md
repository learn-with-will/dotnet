---
slug: switch-statements-and-expressions
title: "Switch Statements and Expressions"
topic: syntax-and-types
kind: technique
summary: "Replace cascading condition trees with expressive switch statements and modern switch expressions."
tags:
  - switch
  - switch-expression
  - branching
  - pattern-matching
related:
  - if-else-and-ternary
  - loops-and-iteration
  - enums-and-flags
---

> **In one line:** Modern switch expressions provide concise, pattern-driven value evaluation that replaces verbose switch statements.

## The idea

When branching across multiple discrete values or patterns, cascading `if-else` statements become difficult to maintain. C# provides two ways to handle multi-branch logic:
1. **The Classic `switch` Statement**: Procedural statements organized with `case` labels, `break` commands, and a `default` fallback.
2. **The Modern `switch` Expression**: Introduced in modern C#, switch expressions treat branching as an expression that evaluates directly to a result value using concise lambda-like arrow syntax (`=>`).

| Feature | Classic `switch` Statement | Modern `switch` Expression |
|---|---|---|
| **Syntax** | `switch (x) { case 1: ... break; }` | `x switch { 1 => "one", _ => "other" }` |
| **Form** | Statement (executes actions) | Expression (returns a value) |
| **Fallback** | `default:` | Discard pattern `_` |
| **Fallthrough** | Requires explicit `break` | No fallthrough; only matching branch evaluates |

> **Note:** The underscore (`_`) in a switch expression represents the **discard pattern**, serving the exact same purpose as the `default:` label in a classic switch statement.

## See it

Observe how a verbose switch statement transforms into a clean switch expression:

```csharp
// Before: Verbose classic switch statement
int dayNumber = 3;
string dayName;
switch (dayNumber)
{
    case 1: dayName = "Monday"; break;
    case 2: dayName = "Tuesday"; break;
    case 3: dayName = "Wednesday"; break;
    default: dayName = "Unknown"; break;
}

// After: Modern concise switch expression
string modernDay = dayNumber switch
{
    1 => "Monday",
    2 => "Tuesday",
    3 => "Wednesday",
    _ => "Unknown"
};
```

The switch expression returns the mapped value directly, eliminating repetitive assignments and `break` statements.

## Go deeper

Switch expressions integrate seamlessly with C# pattern matching. You can match against relational ranges (`>= 100`), multiple conditions combined with `or` and `and`, and property filters, all guarded by conditional `when` clauses.

Static typing in C# provides rigorous memory safety by guaranteeing that data representations conform strictly to declared types before execution begins. When expressions are evaluated, the C# compiler validates variable lifetimes, prevents invalid conversions, and generates compact IL byte streams. By combining static typing with zero-cost abstractions, .NET applications maintain high runtime throughput without compromising programmer productivity or architectural clarity.

## Watch out

- In switch expressions, omitting the discard fallback (_) causes a runtime SwitchExpressionException if an unhandled value is passed.
- Classic switch statements do not allow silent fallthrough; every non-empty case block must end with break, return, or throw.

## Remember

- Classic switch statements execute procedural code blocks across matching cases.
- Modern switch expressions evaluate directly to a return value using arrow syntax (=>).
- The discard pattern (_) acts as the universal default fallback branch.
