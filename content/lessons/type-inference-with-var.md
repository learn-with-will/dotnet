---
slug: type-inference-with-var
title: "Type Inference with var and Constants"
topic: syntax-and-types
kind: technique
summary: "The var keyword uses compile-time type inference to keep declarations clean without sacrificing static typing."
tags:
  - var
  - type-inference
  - const
  - declarations
related:
  - value-vs-reference-types
  - built-in-types-and-decimal
  - type-conversions-and-casting
---

> **In one line:** The var keyword enables compile-time type inference without losing any static type safety.

## The idea

In C#, declaring local variables can become verbose when types have lengthy names. The **`var`** keyword allows the C# compiler to infer the exact type of a local variable automatically from the right-hand initialization expression.

It is crucial to understand that `var` in C# is **not** like `var` in JavaScript. In C#, `var` is completely statically typed at compile time. Once the compiler deduces the type, that variable can never be assigned a value of any different type.

| Declaration | Inferred Type | Static Safety |
|---|---|---|
| `var count = 5;` | `System.Int32` | Statically enforced (cannot assign `"hello"`) |
| `var rate = 4.5m;` | `System.Decimal` | Statically enforced |
| `var list = new List<string>();` | `List<string>` | Statically enforced |
| `const double Pi = 3.14159;` | Compile-time constant | Immutable, evaluated at compile time |

> **Tip:** Use `var` when the type is obvious from the right-hand side (e.g. `var stream = new FileStream(...)`). When the type is not obvious from reading the line, explicit typing improves code clarity.

## See it

Compare readability with and without `var`:

```csharp
// Verbose duplication of type name
Dictionary<string, List<int>> mapA = new Dictionary<string, List<int>>();

// Clean and readable with compile-time type inference
var mapB = new Dictionary<string, List<int>>();

// The compiler still prevents type errors:
// mapB = "invalid string"; // Compiler Error CS0029
```

The compiled Intermediate Language for both `mapA` and `mapB` is 100% identical.

## Go deeper

Constants declared with `const` are evaluated strictly at compile time. The compiler substitutes their raw values directly into the call sites of the calling assemblies. If you change a public `const` in a referenced library, consuming projects must be recompiled to observe the updated value. For values that might change across builds without recompilation, use `static readonly` fields instead of `const`.

Static typing in C# provides rigorous memory safety by guaranteeing that data representations conform strictly to declared types before execution begins. When expressions are evaluated, the C# compiler validates variable lifetimes, prevents invalid conversions, and generates compact IL byte streams. By combining static typing with zero-cost abstractions, .NET applications maintain high runtime throughput without compromising programmer productivity or architectural clarity.

Static typing in C# provides rigorous memory safety by guaranteeing that data representations conform strictly to declared types before execution begins. When expressions are evaluated, the C# compiler validates variable lifetimes, prevents invalid conversions, and generates compact IL byte streams. By combining static typing with zero-cost abstractions, .NET applications maintain high runtime throughput without compromising programmer productivity or architectural clarity.

## Watch out

- var can only be used on local variables with an initializer; it cannot be used for method parameters, return types, or class fields.
- Do not confuse var with dynamic; var is strictly checked at compile time with zero runtime overhead.

## Remember

- var is compile-time type inference; variables remain strictly typed.
- Use var when the type is obvious from the constructor or right-hand expression.
- const values are baked into IL at compile time; use static readonly for runtime constants.
