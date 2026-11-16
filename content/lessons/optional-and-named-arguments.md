---
slug: optional-and-named-arguments
title: "Optional and Named Arguments"
topic: methods-and-strings
kind: technique
summary: "Clarify method invocations with default parameter values and explicit named argument labels."
tags:
  - methods
  - arguments
  - default-values
  - readability
related:
  - method-declaration-and-returns
  - passing-by-reference
  - method-overloading-and-expression-bodied
---

> **In one line:** Provide default parameter values to make arguments optional, and use named arguments to clarify call sites.

## The idea

Methods often have configuration parameters that usually take common defaults (e.g. a timeout of 30 seconds, or a flag to include metadata). C# provides two complementary features to simplify invoking such methods:

1. **Optional Parameters**: You assign default constant values to parameters in the method declaration. Callers can omit those arguments, and the compiler automatically supplies the defaults. Optional parameters must appear *after* all required parameters in the parameter list.
2. **Named Arguments**: Callers can prefix arguments with the parameter name followed by a colon (`paramName: value`). This makes call sites self-documenting and allows arguments to be passed in any arbitrary order.

| Feature | Declaration / Call Syntax | Benefit |
|---|---|---|
| **Optional Parameter** | `void Log(string msg, bool verbose = false)` | Eliminates redundant method overloads |
| **Named Argument** | `Log(msg: "Ready", verbose: true)` | Disambiguates boolean flags and constants |
| **Reordered Call** | `Configure(retries: 3, url: "https://...")` | Allows passing parameters out of order |

> **Tip:** Named arguments are especially valuable for methods that accept multiple boolean flags or null values, turning cryptic calls like `SetState(true, false, true)` into clear statements like `SetState(logging: true, audit: false, retry: true)`.

## See it

Declare and call a method utilizing optional and named parameters:

```csharp
public static void ExportReport(string title, string format = "PDF", bool sendEmail = false)
{
    Console.WriteLine($"Exporting '{title}' as {format} (Send Email: {sendEmail})");
}

// Call with defaults
ExportReport("Q3 Financials");

// Call with named arguments, skipping format to use its default
ExportReport("Q3 Financials", sendEmail: true);

// Call with explicit named arguments in custom order
ExportReport(format: "CSV", title: "User Audit", sendEmail: false);
```

Named arguments clarify the intent of the caller without reading the method implementation.

## Go deeper

Default values for optional parameters are substituted into the calling assembly's IL at compile time. If you change a default value in a public class library (e.g. changing `int timeout = 30` to `int timeout = 60`), previously compiled client applications will continue passing `30` until those client projects are recompiled.

Efficient method invocation and text management are central to developing high-performance .NET applications. Memory management in text processing requires constant attention to allocation patterns and character encodings. By combining immutable strings for thread-safe read operations with specialized allocation-free buffers for high-frequency modifications, developers prevent garbage collection pressure while maintaining expressive and readable codebase structures.

## Watch out

- All optional parameters must appear after required parameters in the parameter list.
- Default values for optional parameters must be compile-time constants (numbers, strings, booleans, or null).

## Remember

- Optional parameters define default fallback values used when omitted by callers.
- Optional parameters must follow all required parameters in the method signature.
- Named arguments improve code readability and allow passing arguments in any order.
