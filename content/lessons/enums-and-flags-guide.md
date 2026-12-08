---
slug: enums-and-flags-guide
title: "Enums and Flags"
topic: data-modeling-and-patterns
kind: task
summary: "Represent fixed sets of café options with enum, combine multiple options using [Flags], and parse text safely with Enum.TryParse."
goal: "Define readable enums, combine bit-flag options with [Flags], and parse or validate enum values safely."
requires: [records-and-with]
aliases: [enums-and-flags]
api: ["enum", "[Flags]", "Enum.TryParse"]
tags: [enums, flags, types, data-modeling]
related: [records-and-with, pattern-matching-guide]
---
## Why you need it

> **Key idea:** An **`enum`** replaces magic strings and numbers like `"L"` or `16` with a compiler-checked set of named constants.

At Corner Café, a drink size is always `Small`, `Medium`, or `Large`, never `"X-Medium"`. Meanwhile, drink customizations such as `OatMilk` and `ExtraShot` can be combined at the same time using `[Flags]`.

## Single-choice `enum` types

> **Enum:** a value type backed by integers (usually `int`) that defines a fixed set of named constants.

By default, enum values start at `0, 1, 2...`. You can also assign explicit numbers such as ounce sizes (`Small = 8, Medium = 12, Large = 16`):

```csharp
// CupSizes.cs
var size = CupSize.Large;
Console.WriteLine($"{size} = {(int)size} oz");
Console.WriteLine($"Parsed: {Enum.TryParse<CupSize>("Medium", ignoreCase: true, out var parsed)} -> {parsed}");

enum CupSize { Small = 8, Medium = 12, Large = 16 }
```

**Result:**

```text
Large = 16 oz
Parsed: True -> Medium
```

## Combining options with `[Flags]`

> **Key idea:** Mark an enum **`[Flags]`** and use powers of two (`1 << 0`, `1 << 1`, `1 << 2`) so options combine cleanly with `|`.

Without `[Flags]`, printing `OatMilk | ExtraShot` prints a raw integer (`3`). With `[Flags]`, `.ToString()` prints `"OatMilk, ExtraShot"`:

```csharp
// Modifiers.cs
var mods = DrinkModifiers.OatMilk | DrinkModifiers.ExtraShot;
Console.WriteLine($"Modifiers: {mods}");
Console.WriteLine($"Has OatMilk: {mods.HasFlag(DrinkModifiers.OatMilk)}");

[Flags]
enum DrinkModifiers
{
    None = 0,
    OatMilk = 1 << 0,
    ExtraShot = 1 << 1,
    Decaf = 1 << 2
}
```

**Result:**

```text
Modifiers: OatMilk, ExtraShot
Has OatMilk: True
```

> **You might think:** Casting any integer like `(CupSize)99` throws an error because `99` is not in the enum.
>
> **Actually:** C# allows any underlying integer to be cast to an `enum`! Validate untrusted numbers or parsed strings with `Enum.IsDefined(typeof(CupSize), value)` before trusting them.

## Try it

**Step 1.** Create `OrderMods.cs` and run `dotnet run OrderMods.cs`:

```csharp
// OrderMods.cs
var mods = DrinkModifiers.OatMilk | DrinkModifiers.Decaf;
Console.WriteLine(mods);
Console.WriteLine($"Valid 16 oz? {Enum.IsDefined((CupSize)16)}");
Console.WriteLine($"Valid 99 oz? {Enum.IsDefined((CupSize)99)}");

enum CupSize { Small = 8, Medium = 12, Large = 16 }

[Flags]
enum DrinkModifiers { None = 0, OatMilk = 1 << 0, ExtraShot = 1 << 1, Decaf = 1 << 2 }
```

**Result:**

```text
OatMilk, Decaf
Valid 16 oz? True
Valid 99 oz? False
```

**Step 2.** Toggle off `OatMilk` using `mods &= ~DrinkModifiers.OatMilk;` and verify only `Decaf` remains.

## Common mistakes

- **Using sequential numbers (`1, 2, 3`) on a `[Flags]` enum.** Because `3 = 1 | 2`, `3` collides with combining the first two options. Always use `0` for `None` and powers of two (`1 << 0`, `1 << 1`, `1 << 2`, ...).
- **Assuming `Enum.TryParse("99", out CupSize s)` rejects undefined numbers.** `TryParse` accepts numeric strings like `"99"`! Follow up with `Enum.IsDefined(s)` when validating external input.
- **Testing `mods.HasFlag(DrinkModifiers.None)`.** Because `None` is `0`, `HasFlag(None)` always returns `true`. Check `mods == DrinkModifiers.None` instead.

## Recap

- An `enum` defines a named, strongly typed set of integer constants.
- Use `Enum.TryParse<T>(..., ignoreCase: true, out var val)` plus `Enum.IsDefined(val)` to validate external text safely.
- Apply `[Flags]` with powers of two (`1 << n`) and `None = 0` when multiple choices can be combined with `|`.
- Check flags with `.HasFlag(...)` or bitwise `&`, and never pass `None` (`0`) to `HasFlag`.

**You now know how to model choices and flags with enums.** Next, lesson 9.4 puts records, types, and collections together using deep C# pattern matching.
