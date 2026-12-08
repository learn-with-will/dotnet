---
slug: strings-and-comparison
title: "Strings, immutability and comparison"
topic: strings-and-text
kind: concept
summary: "Work with immutable C# strings, clean user input with Trim, and compare text safely with StringComparison.OrdinalIgnoreCase."
goal: "Explain string immutability and compare or search C# strings safely using StringComparison rules."
requires: [conversions-and-parsing]
aliases: [string-immutability, string-comparison-and-searching]
api: ["StringComparison", "Trim()", "Contains()"]
tags: [strings, immutability, comparison, text]
related: [string-formatting-and-builder, value-and-reference-types]
---
## Why you need it

> **Key idea:** A C# **`string`** is **immutable**, so every text operation returns a new string rather than editing the original.

At Corner Café, customers type `"  oat latte  "` with extra spaces, or `"ESPRESSO"` in all caps. If you compare strings blindly or assume `.Trim()` edits the variable in place, orders fail to match.

## Why strings are immutable

> **Immutability:** a property of an object whose contents cannot change after it is created.

Calling `drink.Trim()` does not alter `drink`. It builds and returns a fresh `string` with leading and trailing whitespace removed.

```csharp
// Program.cs
string drink = "  oat latte  ";
string cleaned = drink.Trim();

Console.WriteLine($"Original: '{drink}'");
Console.WriteLine($"Trimmed:  '{cleaned}'");
```

**Result:**

```text
Original: '  oat latte  '
Trimmed:  'oat latte'
```

> **You might think:** Calling `drink.Trim();` on its own line cleans `drink` in place.
>
> **Actually:** Ignoring the return value throws the trimmed string away. Always assign the result back: `drink = drink.Trim();`.

## Comparing and searching text safely

> **Key idea:** Pass **`StringComparison.Ordinal`** or **`StringComparison.OrdinalIgnoreCase`** for reliable code comparisons.

Plain `==` uses ordinal case-sensitive matching. For user-typed menu names, compare with `StringComparison.OrdinalIgnoreCase` instead of calling `.ToLower()`.

Why avoid `.ToLower() == "espresso"`? It allocates a new string and depends on the machine's locale (for example, Turkish `"I"` lowercases differently).

| Operation | Safe Pattern | Purpose |
|---|---|---|
| Exact match | `string.Equals(a, b, StringComparison.Ordinal)` | IDs, keys, promo codes |
| Case-insensitive | `string.Equals(a, b, StringComparison.OrdinalIgnoreCase)` | Menu names, user search |
| Substring check | `text.Contains("latte", StringComparison.OrdinalIgnoreCase)` | Filter menu items |
| Prefix / suffix | `text.StartsWith("Oat", StringComparison.Ordinal)` | Check milk prefix |

```csharp
// Program.cs
string input = "ESPRESSO";
string cleaned = "oat latte";

bool exactMatch = string.Equals(input, "espresso", StringComparison.Ordinal);
bool ignoreCase = string.Equals(input, "espresso", StringComparison.OrdinalIgnoreCase);

Console.WriteLine($"Ordinal: {exactMatch}, OrdinalIgnoreCase: {ignoreCase}");
Console.WriteLine($"Contains 'latte': {cleaned.Contains("latte", StringComparison.OrdinalIgnoreCase)}");
```

**Result:**

```text
Ordinal: False, OrdinalIgnoreCase: True
Contains 'latte': True
```

## Common mistakes

- **Trying to edit a character by index.** Writing `s[0] = 'M';` fails with `error CS0200: Property or indexer 'string.this[int]' cannot be assigned to -- it is read only`. Build a new string instead.
- **Forgetting to save the result of `.Trim()` or `.Replace()`.** Calling `name.Trim();` without `name = ...` leaves `name` unchanged.
- **Using `.ToUpper()` for comparisons.** Pass `StringComparison.OrdinalIgnoreCase` directly to `string.Equals`, `Contains`, or `StartsWith` to avoid extra allocations and locale bugs.

## Recap

- C# strings are immutable sequences of UTF-16 characters (`char`).
- Methods like `Trim()`, `Replace()`, and `ToUpperInvariant()` always return a new `string`.
- Use `StringComparison.Ordinal` for exact matches and `StringComparison.OrdinalIgnoreCase` for case-insensitive lookups.
- Never allocate new strings with `.ToLower()` just to compare two strings.

**You now know how immutable strings and comparisons work.** Next, lesson 3.2 formats aligned text with interpolation and builds loops cleanly with `StringBuilder`.
