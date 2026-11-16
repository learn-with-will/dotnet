---
slug: compiler-flow-analysis-attributes
title: "Flow Analysis Attributes"
topic: nullability-and-async
kind: pattern
summary: "Guide the C# compiler static null analysis with attributes like [NotNullWhen] and [MaybeNull]."
tags:
  - flow-analysis
  - attributes
  - null-safety
  - static-analysis
related:
  - nullable-context-and-annotations
  - null-forgiving-and-null-coalescing
  - null-conditional-navigation
---

> **In one line:** Decorate methods with null flow analysis attributes to inform the compiler when values are guaranteed non-null.

## The idea

The C# compiler uses sophisticated static flow analysis to track null state across `if` statements and variable assignments. However, the compiler cannot inspect what happens across custom validation helper methods.

For example, if you write a custom `IsNullOrEmpty(string? value)` method or a `TryGet` method, the compiler does not know that when the method returns `true`, the out parameter is guaranteed to be non-null.

To communicate these guarantees to the compiler, .NET provides **flow analysis attributes** in `System.Diagnostics.CodeAnalysis`:
- **`[NotNullWhen(true)]`**: Tells the compiler that an argument is guaranteed non-null if the method returns `true`.
- **`[NotNullWhen(false)]`**: Guarantees non-null when returning `false` (e.g. `string.IsNullOrEmpty`).
- **`[DoesNotReturn]`**: Informs the compiler that a helper method throws an exception and never returns.

| Attribute | Applied To | Informs Compiler |
|---|---|---|
| `[NotNullWhen(true)]` | Out parameter | Non-null if method returns `true` |
| `[NotNullWhen(false)]` | Parameter | Non-null if method returns `false` |
| `[NotNull]` | Return / Parameter | Output is never null even if input was |
| `[DoesNotReturn]` | Method | Execution terminates (throws exception) |

> **Tip:** Standard library methods like `string.IsNullOrEmpty` and `Dictionary.TryGetValue` are pre-decorated with these attributes, which is why the compiler permits accessing values after a successful check.

## See it

Annotate a custom TryParse helper with `[NotNullWhen(true)]`:

```csharp
using System.Diagnostics.CodeAnalysis;

public static class CacheManager
{
    // Attributes inform the compiler that 'data' is NOT null when returning true!
    public static bool TryGetData(string key, [NotNullWhen(true)] out string? data)
    {
        if (key == "valid")
        {
            data = "Retrieved Payload";
            return true;
        }

        data = null;
        return false;
    }
}

// Consuming the method:
if (CacheManager.TryGetData("valid", out string? result))
{
    // The compiler knows result is NOT null here! Zero warnings!
    Console.WriteLine($"Length: {result.Length}");
}
```

Without `[NotNullWhen(true)]`, the compiler would emit a CS8602 warning on `result.Length`.

## Go deeper

The `[MemberNotNull(nameof(PropertyName))]` attribute is invaluable in constructors and helper methods. If a constructor delegates property initialization to a helper method `Init()`, the compiler issues warnings that non-nullable properties were uninitialized. Adding `[MemberNotNull(nameof(MyProp))]` to `Init()` satisfies the compiler.

## Watch out

- Flow attributes are contracts of honesty; if you mark an out parameter [NotNullWhen(true)] but assign null, you introduce runtime bugs.
- Always import System.Diagnostics.CodeAnalysis to access nullability attributes.

## Remember

- Flow analysis attributes bridge the gap between runtime checks and compiler warnings.
- [NotNullWhen(true)] informs the compiler that an out parameter is non-null on success.
- [DoesNotReturn] informs the compiler that a method halts execution by throwing.
