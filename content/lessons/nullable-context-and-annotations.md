---
slug: nullable-context-and-annotations
title: "Nullable Reference Types and Context"
topic: nullability-and-async
kind: concept
summary: "Prevent NullReferenceException at compile time by enabling nullable annotations and compiler flow analysis."
tags:
  - nullable
  - nrt
  - compile-time
  - type-safety
related:
  - null-forgiving-and-null-coalescing
  - null-conditional-navigation
  - compiler-flow-analysis-attributes
---

> **In one line:** Nullable reference types enforce compile-time null safety by differentiating nullable and non-nullable types.

## The idea

Sir Tony Hoare famously called the invention of the null pointer his "billion-dollar mistake." In older C#, any reference type variable could silently hold `null`, leading to sudden `NullReferenceException` crashes in production.

Modern C# provides **Nullable Reference Types (NRT)**, enabled by default in all new templates via `<Nullable>enable</Nullable>`.
Under NRT, the compiler changes its default assumptions:
1. **Non-Nullable Reference Types (`string`)**: Cannot be null. Assigning `null` triggers a compile-time warning.
2. **Nullable Reference Types (`string?`)**: Explicitly declared with a question mark (`?`). Can hold `null`. The compiler forces you to check for null before accessing its members.

| Declaration | Can Hold Null? | Compiler Behavior |
|---|---|---|
| `string name` | **No** (Non-nullable) | Warning if assigned `null` or uninitialized |
| `string? nickname` | **Yes** (Nullable) | Warning if accessed without a null check |

> **Important:** Nullable reference types are a **compile-time static analysis feature**. At run time, `string` and `string?` are the exact same type (`System.String`). NRT emits compiler warnings; it does not add runtime overhead.

## See it

Observe compile-time null safety warnings in action:

```csharp
#nullable enable

public class Profile
{
    // Non-nullable: must be initialized to a valid string
    public string FullName { get; set; } = string.Empty;

    // Nullable: explicitly allowed to be null
    public string? MiddleName { get; set; }
}

var profile = new Profile { FullName = "Alex Smith" };

// Safe: FullName cannot be null
Console.WriteLine(profile.FullName.ToUpper());

// Compiler Warning CS8602: Dereference of a possibly null reference!
// Console.WriteLine(profile.MiddleName.ToUpper());

// Correct: check before accessing
if (profile.MiddleName != null)
{
    Console.WriteLine(profile.MiddleName.ToUpper());
}
```

The compiler flags the unsafe dereference before the code ever runs.

## Go deeper

Nullable reference types are distinct from **nullable value types** (`int?` or `Nullable<int>`). While nullable value types are a real runtime struct holding a `Value` and `HasValue` flag, nullable reference types are purely compile-time metadata attributes (`[Nullable]`). The IL emitted for `string` and `string?` is 100% identical.

## Watch out

- Nullable reference types do not prevent null at run time from external sources (like deserialized JSON); runtime guards are still necessary.
- Remember that <Nullable>enable</Nullable> in .csproj must be turned on to activate static null analysis.

## Remember

- Nullable Reference Types bring compile-time static null safety to C#.
- Types without ? cannot be null; types with ? are explicitly nullable.
- NRT is a compile-time warning feature that introduces zero runtime overhead.
