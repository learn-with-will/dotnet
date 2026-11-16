---
slug: switch-expressions-and-when-guards
title: "Switch Expressions with When Guards"
topic: structs-records-patterns
kind: technique
summary: "Evaluate complex multidimensional patterns cleanly using switch expressions and conditional when guards."
tags:
  - switch-expression
  - when-guards
  - pattern-matching
  - branching
related:
  - enums-and-flags
  - type-and-declaration-patterns
  - property-and-relational-patterns
---

> **In one line:** Add when clauses to pattern matches to apply fine-grained boolean conditions before selecting a branch.

## The idea

While pattern matching covers types, properties, and ranges, some business logic requires evaluating conditions that cannot be expressed through patterns alone (e.g. comparing two properties against each other, or invoking an external helper method).

C# provides **`when` guards** (conditional filters) for pattern matches and switch expressions.
A branch with a `when` clause matches only if:
1. The pattern matches the shape and type of the value.
2. The boolean expression in the `when` clause evaluates to `true`.

| Element | Syntax | Purpose |
|---|---|---|
| **Pattern** | `Order o` | Type or property match |
| **When Guard** | `when o.Items.Count > 10` | Additional boolean condition |
| **Arrow Result** | `=> "Bulk Order"` | Evaluated return value |
| **Discard** | `_ => "Standard"` | Mandatory fallback branch |

> **Tip:** If a branch with a `when` guard fails its condition, the switch expression does not terminate; it simply falls through to test subsequent branches.

## See it

Implement tiered business logic using switch expressions and `when` guards:

```csharp
public record BankTransaction(decimal Amount, bool IsInternational, bool IsFlagged);

public static string EvaluateTransaction(BankTransaction txn) => txn switch
{
    // Guard: flagged transactions are blocked immediately
    _ when txn.IsFlagged => "BLOCKED: Fraud review required.",

    // International transfers with high amounts
    { IsInternational: true } when txn.Amount > 10_000m => "MANUAL_APPROVAL: Large international wire.",

    // Domestic high amount
    { IsInternational: false } when txn.Amount > 25_000m => "FLAGGED: Domestic reporting required.",

    // Standard processing
    _ => "APPROVED: Standard transaction."
};

var t1 = new BankTransaction(15000m, true, false);
Console.WriteLine(EvaluateTransaction(t1)); // Outputs: MANUAL_APPROVAL...
```

The `when` clause allows fine-grained rules without breaking the declarative structure.

## Go deeper

The C# compiler checks switch expressions for **exhaustiveness**. If the compiler detects that a switch expression does not handle all possible inputs (e.g. you match against an enum but omit one of its members and provide no discard `_`), it issues a warning. If an unhandled value is encountered at run time, the runtime throws a `SwitchExpressionException`. Always include a discard `_` unless all enum variants are explicitly handled.

Modern C# unifies high-performance memory efficiency with expressive data modeling through immutable records, stack-allocated structs, and pattern matching. By inspecting data shapes declaratively and preserving value semantics across architectural layers, developers eliminate defensive copying and ensure deterministic equality comparisons across distributed services.

## Watch out

- Place specific when guards before general branches; if a broader pattern matches first, the guarded branch is never reached.
- Omitting the discard (_) branch causes a runtime SwitchExpressionException if an uncovered value is encountered.

## Remember

- when clauses add arbitrary boolean conditions to pattern-matching branches.
- Execution falls through to subsequent branches if the when condition is false.
- Always supply a discard branch (_) to guarantee exhaustive pattern coverage.
