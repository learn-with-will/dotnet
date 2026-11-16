---
slug: null-forgiving-and-null-coalescing
title: "Null Coalescing and Null Forgiving"
topic: nullability-and-async
kind: technique
summary: "Provide fallback values with ?? and ??=, and suppress false-positive compiler warnings with the null-forgiving ! operator."
tags:
  - null-coalescing
  - null-forgiving
  - operators
  - null-safety
related:
  - nullable-context-and-annotations
  - null-conditional-navigation
  - compiler-flow-analysis-attributes
---

> **In one line:** Provide fallback defaults using ?? and ??=, and suppress known false-positive warnings using the null-forgiving ! operator.

## The idea

When working with nullable values, you need concise operators to provide fallbacks and guide the compiler:

- **Null-Coalescing Operator (`??`)**: Returns the left-hand operand if not null; otherwise evaluates and returns the right-hand fallback: `name ?? "Anonymous"`.
- **Null-Coalescing Assignment (`??=`)**: Assigns the right-hand value to the variable *only* if the variable is currently null.
- **Null-Forgiving Operator (`!`)**: A compile-time postfix operator that tells the compiler: "I know you think this might be null, but I guarantee at run time it is not. Suppress the warning."

| Operator | Syntax | Meaning |
|---|---|---|
| `??` | `a ?? fallback` | Returns `a` if non-null, else `fallback` |
| `??=` | `a ??= defaultValue` | Assigns only if `a` is null |
| `!` | `item!.Property` | Suppresses compile-time null warning |

> **Watch out:** The null-forgiving operator (`!`) disables compiler warnings, but does **nothing** at run time. If the value actually is null when the line executes, a `NullReferenceException` crashes the process. Never use `!` to silence warnings you don't understand.

## See it

Apply null coalescing and the null-forgiving operator:

```csharp
string? userNickname = null;

// Fallback with null-coalescing (??)
string displayName = userNickname ?? "Guest User";
Console.WriteLine($"Welcome, {displayName}"); // Outputs: "Welcome, Guest User"

// Conditional assignment with ??=
List<string>? tags = null;
tags ??= []; // Instantiates list only if tags is null
tags.Add("dotnet");

// Null-forgiving operator (!) on guaranteed non-null DTO property
string rawId = GetValidIdFromDatabase()!;
Console.WriteLine($"ID length: {rawId.Length}");

string? GetValidIdFromDatabase() => "ID-9921";
```

The `??` operator guarantees that `displayName` is non-null.

## Go deeper

You can chain null-coalescing operators: `string finalName = firstChoice ?? secondChoice ?? fallback;`. The evaluation short-circuits: the moment a non-null value is encountered on the left, none of the subsequent expressions are evaluated.

Static null safety and non-blocking asynchronous programming ensure modern .NET applications remain responsive and resilient against runtime crashes. By eliminating null pointer ambiguities at compile time and yielding thread pool threads during in-flight I/O operations, systems achieve massive concurrent throughput while maintaining clear, linear code readability.

Static null safety and non-blocking asynchronous programming ensure modern .NET applications remain responsive and resilient against runtime crashes. By eliminating null pointer ambiguities at compile time and yielding thread pool threads during in-flight I/O operations, systems achieve massive concurrent throughput while maintaining clear, linear code readability.

## Watch out

- Do not overuse the null-forgiving operator (!); it masks genuine bugs and defeats the purpose of null safety.
- Remember that ?? short-circuits; right-hand expressions are only evaluated when the left side is null.

## Remember

- ?? provides a fallback value when the left expression is null.
- ??= assigns a default value only if the target variable is currently null.
- The ! operator suppresses compile-time null warnings without runtime safety.
