---
slug: method-overloading-and-expression-bodied
title: "Method Overloading and Expression Bodies"
topic: methods-and-strings
kind: technique
summary: "Define multiple methods sharing a name with distinct signatures, and condense single-statement methods."
tags:
  - overloading
  - expression-bodied
  - syntax
  - methods
related:
  - method-declaration-and-returns
  - optional-and-named-arguments
  - passing-by-reference
---

> **In one line:** Overload methods by providing distinct parameter signatures, and condense single-statement methods with arrow syntax.

## The idea

C# allows multiple methods in the same class to share the exact same name, as long as their parameter lists are unique. This capability is called **method overloading**.

The compiler differentiates overloaded methods by their **method signature**:
- The method name.
- The number, types, and modifiers (`ref`, `out`, `in`) of its parameters.

> **Important:** The return type is **not** part of the method signature for overloading purposes. You cannot declare two methods with the same name and parameter types that differ only by return type.

For methods containing a single expression or return statement, C# supports **expression-bodied members** using the lambda arrow operator (`=>`), eliminating curly braces and explicit `return` keywords.

| Style | Syntax | Best For |
|---|---|---|
| **Block-Bodied** | `public int Add(int a, int b) { return a + b; }` | Multi-line statements, loops, exception handling |
| **Expression-Bodied** | `public int Add(int a, int b) => a + b;` | Single expressions, formulas, simple delegates |

> **Tip:** Expression-bodied syntax works identically on properties, constructors, and indexers.

## See it

Observe method overloading combined with concise expression-bodied syntax:

```csharp
public static class TextFormatter
{
    // Overload 1: Format a simple string
    public static string Format(string text) => text.Trim();

    // Overload 2: Format with a prefix tag
    public static string Format(string text, string tag) =>
        $"[{tag.ToUpperInvariant()}] {text.Trim()}";

    // Overload 3: Format with a numeric code
    public static string Format(string text, int code) =>
        $"[ERR-{code:D4}] {text.Trim()}";
}

Console.WriteLine(TextFormatter.Format("  System starting  "));
Console.WriteLine(TextFormatter.Format("Access denied", "Auth"));
Console.WriteLine(TextFormatter.Format("Disk full", 404));
```

The C# compiler chooses the correct method overload at compile time based on argument types.

## Go deeper

Method overload resolution in C# uses complex compile-time tie-breaking rules. If a method accepts an `int` and another accepts a `long`, calling it with a literal integer `42` binds to the `int` overload because it is a "better conversion". If an invocation matches multiple overloads equally (e.g. involving optional arguments or implicit casts), compiler error CS0121 ("The call is ambiguous") occurs.

Efficient method invocation and text management are central to developing high-performance .NET applications. Memory management in text processing requires constant attention to allocation patterns and character encodings. By combining immutable strings for thread-safe read operations with specialized allocation-free buffers for high-frequency modifications, developers prevent garbage collection pressure while maintaining expressive and readable codebase structures.

## Watch out

- Two methods cannot differ solely by their return types; their parameter lists must be distinct.
- Do not overuse expression-bodied syntax for complex multi-step logic; readability should always guide syntax choice.

## Remember

- Method overloading allows identical method names differentiated by parameter signatures.
- Return types are not considered during overload resolution.
- Expression-bodied methods (=>) condense single-expression methods into clean one-liners.
