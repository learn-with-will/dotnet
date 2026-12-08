---
slug: nullable-reference-types-guide
title: "Nullable reference types and null operators"
topic: null-safety-and-exceptions
kind: concept
summary: "Prevent NullReferenceException with nullable reference types, null-coalescing operators, C# 14 ?.=/null-conditional assignment, and flow attributes."
goal: "Distinguish compile-time nullable reference annotations from Nullable<T>, use ?./??/??=/?.= safely, and apply flow attributes."
requires: [linq-deferred-execution]
aliases: [nullable-context-and-annotations, null-forgiving-and-null-coalescing, null-conditional-navigation, compiler-flow-analysis-attributes]
api: ["?. / ??", "?.=", "[NotNullWhen]"]
tags: [nullability, nrt, csharp14, safety]
related: [exceptions-and-error-handling, value-and-reference-types]
---
## Why you need it

> **Key idea:** **Nullable reference types (NRTs)** turn silent `NullReferenceException` crashes into **compile-time warnings** (`CS8602`) before your app ships.

When a Corner Café lookup returns no matching order, forgetting a `null` check crashes the register at runtime. Enabling `<Nullable>enable</Nullable>` (the default in modern `.csproj` templates) lets the compiler track which variables may be `null`.

## Nullable annotations, `?.`, `??`, and C# 14 `?.=`

> **Nullable reference type (NRT):** a compile-time annotation (`string?`) plus static flow analysis that warns when you dereference a possibly null reference.

Unlike **nullable value types** (`int?`, which compiles to the real runtime struct `System.Nullable<int>`), `string?` is **erased at run time**—it emits metadata and compiler warnings without adding hidden runtime checks.

| Operator / Attribute | Purpose | Café Example |
|---|---|---|
| `?.` | Read member only if non-null | `order?.CustomerName` |
| `??` / `??=` | Provide or assign fallback when null | `name ?? "Walk-in"` |
| `?.=` (C# 14) | Assign left side only if receiver is non-null | `order?.CustomerName = "Maya";` |
| `!` | Null-forgiving operator (silences compiler only) | `name!.Length` (avoid unless proven safe) |
| `[NotNullWhen(true)]` | Tells compiler `out` param is non-null on `true` | `bool TryGetNote(..., [NotNullWhen(true)] out string? note)` |

```csharp
// Program.cs
using System.Diagnostics.CodeAnalysis;

CustomerOrder? order = FindOrder(1);
Console.WriteLine($"Customer: {order?.CustomerName ?? "Walk-in"}");

// C# 14 null-conditional assignment (?.=)
CustomerOrder? missing = null;
missing?.CustomerName = "Never assigned";
order?.CustomerName = "Maya Patel";
Console.WriteLine($"Updated: {order?.CustomerName}, Missing is null: {missing is null}");

if (TryGetNote(order, out string? note))
    Console.WriteLine($"Note length: {note.Length}");
```

```csharp
// Helpers.cs
static CustomerOrder? FindOrder(int id) => id == 1 ? new("Maya") : null;

static bool TryGetNote(CustomerOrder? o, [NotNullWhen(true)] out string? note)
{
    note = o is null ? null : "Extra hot";
    return note is not null;
}

class CustomerOrder(string name) { public string CustomerName { get; set; } = name; }
```

**Result:**

```text
Customer: Maya
Updated: Maya Patel, Missing is null: True
Note length: 9
```

> **You might think:** Adding `!` (`order!.CustomerName`) checks for `null` and protects your app at runtime.
>
> **Actually:** The null-forgiving operator `!` only tells the compiler to **ignore the warning**. If `order` really is `null` at runtime, `order!.CustomerName` still throws `NullReferenceException`.

## Common mistakes

- **Dereferencing a nullable variable without checking.** Reading `note.Length` on `string? note` emits `warning CS8602: Dereference of a possibly null reference.` Check `if (note is not null)` or use `note?.Length`.
- **Overusing `!` to silence warnings.** Reserve `!` only for rare cases where an external guarantee holds; prefer `is not null`, `??`, or `[NotNullWhen]`.
- **Confusing `string?` with `int?`.** `int?` is `Nullable<int>` at runtime; `string?` is only a compile-time contract (`string` at runtime).

## Recap

- `<Nullable>enable</Nullable>` makes `string` mean "never null" and `string?` mean "may be null" at compile time.
- Use `?.` to navigate safely, `??` / `??=` for fallbacks, and C# 14 `?.=` to conditionally assign properties without an `if` block.
- Never rely on `!` as a runtime check—it only suppresses compiler warnings.
- Annotate `Try...` helpers with `[NotNullWhen(true)]` so callers get zero null warnings inside `if (Try...(..., out var val))`.

**You now know how nullable reference types catch null bugs early.** Next, lesson 12.2 handles runtime failures cleanly with structured exceptions.
