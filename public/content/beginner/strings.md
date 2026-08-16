---
id: lesson-06
slug: strings
title: "Strings"
level: beginner
order: 6
duration: 20
tags:
  - strings
  - interpolation
  - formatting
  - stringbuilder
  - immutability
summary: "Working with text in C#: strings are immutable reference types, how to build them with interpolation and raw/verbatim literals, the essential string methods, comparing strings correctly, formatting numbers and dates, and using StringBuilder when you change text a lot."
---

# Learning Objectives

By the end of this lesson you will be able to:

- Explain why `string` is an **immutable reference type** and what that means for your code.
- Build strings with **interpolation**, **verbatim** (`@`) and **raw** (`"""`) literals.
- Use common string methods (`Substring`, `Replace`, `Split`, `Contains`, …).
- Compare strings correctly, including **case-insensitive** comparisons.
- Format numbers and dates, and use **`StringBuilder`** for heavy string building.

# Why It Matters

Text is everywhere: names, messages, file contents, JSON, user input. C#'s `string` type is rich and
convenient, but a couple of facts — immutability and how comparison works — trip up beginners in ways
that cause real bugs. This lesson makes text handling second nature.

# Concept Explanation

### Strings are immutable

A `string` is a **reference type**, but it is **immutable**: once created, its characters never
change. Methods that seem to "modify" a string actually **return a new one**:

```csharp
string s = "hello";
s.ToUpper();          // returns "HELLO" but DISCARDS it
Console.WriteLine(s); // still "hello"

s = s.ToUpper();      // reassign to keep the result
Console.WriteLine(s); // "HELLO"
```

Immutability makes strings safe to share, but building a big string by repeated concatenation creates
many throwaway strings (more on that below).

### Creating strings

```csharp
string plain = "Line 1\nLine 2";              // \n = newline, \t = tab
string interp = $"Total: {price:C}";           // interpolation with formatting
string path = @"C:\temp\file.txt";             // verbatim: backslashes are literal
string json = """
    { "name": "Ada" }
    """;                                        // raw string literal (C# 11) — no escaping
```

- **String interpolation** (`$"..."`) embeds expressions in `{ }`, optionally with a format after `:`.
- **Verbatim** (`@"..."`) turns off escape sequences — great for Windows paths and regex.
- **Raw string literals** (`"""..."""`, C# 11) hold multi-line text with quotes and backslashes and
  no escaping — perfect for embedded JSON or SQL.

### Common operations

Every one of these **returns a new string** (or a value); the original is unchanged:

```csharp
"  hi  ".Trim();               // "hi"
"hello".Substring(1, 3);       // "ell"
"a,b,c".Split(',');            // ["a", "b", "c"]
"hello".Replace("l", "L");     // "heLLo"
"hello".Contains("ell");       // true
"hello".StartsWith("he");      // true
"hello".IndexOf('l');          // 2
"hi".Length;                    // 2
```

### Comparing strings

`==` compares strings by **value** (their characters), which is usually what you want:

```csharp
"abc" == "abc"    // true
```

For **case-insensitive** or culture-aware comparison, use `string.Equals` with a `StringComparison`:

```csharp
string.Equals("Hello", "hello", StringComparison.OrdinalIgnoreCase);  // true
```

Use **`Ordinal`**/`OrdinalIgnoreCase` for identifiers, keys, and file names (fast, culture-independent),
and culture-aware comparisons for text shown to users.

### Formatting numbers and dates

Format specifiers turn values into readable text:

```csharp
Console.WriteLine($"{1234.5:C}");    // currency,  e.g. $1,234.50
Console.WriteLine($"{0.25:P}");      // percent,   25.00 %
Console.WriteLine($"{1234.5:N2}");   // number with 2 decimals: 1,234.50
Console.WriteLine($"{DateTime.Now:yyyy-MM-dd}");  // 2026-08-16
```

### Building strings efficiently with `StringBuilder`

Because strings are immutable, concatenating in a big loop allocates a new string every time. For
heavy building, use **`StringBuilder`** (in `System.Text`), which uses one growable buffer:

```csharp
using System.Text;

var sb = new StringBuilder();
for (int i = 0; i < 1000; i++)
    sb.Append(i).Append(", ");
string result = sb.ToString();
```

For a handful of pieces, plain interpolation/concatenation is fine; reach for `StringBuilder` when the
count is large or unknown.

# Key Terminology

- **Immutable** — cannot be changed after creation; "modifying" methods return a new string.
- **String interpolation** — `$"...{expr}..."` embeds values (with optional `:format`).
- **Verbatim string** — `@"..."`, disables escape sequences.
- **Raw string literal** — `"""..."""` (C# 11), multi-line, no escaping.
- **`StringComparison`** — chooses ordinal vs culture, case-sensitive vs insensitive.
- **Format specifier** — a code like `C`, `N2`, `P`, or a date pattern that formats a value.
- **`StringBuilder`** — a mutable buffer for building strings efficiently.

# Options and Trade-offs

| Task | Option A | Option B | How to choose |
| ---- | -------- | -------- | ------------- |
| Combine text | interpolation `$"..."` | `StringBuilder` | Interpolation for a few pieces; `StringBuilder` for many/looped appends. |
| Multi-line literal | raw `"""..."""` | escaped `"...\n..."` | Raw for JSON/SQL/paths with quotes and backslashes; escaped for short strings. |
| Compare | `==` (value, ordinal) | `Equals(..., StringComparison)` | `==` for exact matches; `Equals` with a comparison for case/culture rules. |

# Worked Example

Turn a raw full name into a normalized greeting and a slug:

```csharp
string raw = "  Ada LOVELACE  ";
string name = raw.Trim();                       // "Ada LOVELACE"
string[] parts = name.Split(' ');               // ["Ada", "LOVELACE"]
string proper = $"{parts[0]} {Capitalize(parts[1])}";  // "Ada Lovelace"
string slug = proper.ToLowerInvariant().Replace(' ', '-'); // "ada-lovelace"

Console.WriteLine($"Hello, {proper}!  (slug: {slug})");

static string Capitalize(string w) => w[..1].ToUpper() + w[1..].ToLower();
```

`Trim`, `Split`, interpolation, `Replace`, and range slicing (`w[..1]`, `w[1..]`) each produce new
strings — the original `raw` is untouched.

# Real World Analogy

A `string` is like a **printed page**: you can't erase and rewrite letters on it. To "edit," you print
a **new page** with the changes. A `StringBuilder` is a **whiteboard**: you write, wipe, and add
freely on one surface, then take a photo (`ToString()`) when you're done.

# Examples

## Example 1 — Basic: interpolation beats concatenation

`$"Hello, {name}! You have {count} messages."` is clearer and less error-prone than gluing pieces with
`+` and remembering spaces.

**Why this works:** interpolation reads like the final sentence, with values dropped in place.

## Example 2 — Real-world: case-insensitive lookup

Comparing a user-typed command to known commands with `StringComparison.OrdinalIgnoreCase` means
`"QUIT"`, `"quit"`, and `"Quit"` all match.

**Why this works:** ordinal-ignore-case compares letters without caring about case or culture — ideal
for keywords.

## Example 3 — Pitfall: building strings in a loop

Concatenating `result += line;` for 100,000 lines creates 100,000 intermediate strings and crawls.
Switching to `StringBuilder.Append` uses one buffer and is dramatically faster.

**Why this bites:** immutability means every `+=` allocates a new string; a builder avoids that.

# Common Mistakes

- **Ignoring the return value** of `ToUpper`, `Trim`, `Replace`, etc. — they don't modify in place.
- **Using `+=` in big loops.** Use `StringBuilder`.
- **Comparing user text with `==` when case shouldn't matter.** Use `Equals` with `OrdinalIgnoreCase`.
- **Escaping headaches in paths/regex.** Use verbatim (`@"..."`) or raw (`"""..."""`) strings.

# Best Practices

- Prefer **interpolation** for readability; add format specifiers (`:C`, `:N2`) instead of manual formatting.
- Use **raw string literals** for embedded JSON, SQL, or file paths.
- Choose the right **`StringComparison`**: ordinal for keys/identifiers, culture-aware for user-facing text.
- Use **`StringBuilder`** when the number of appends is large or unknown.

# Summary

- `string` is an **immutable reference type**; "modifying" methods return a **new** string.
- Build strings with **interpolation** (`$"..."`), **verbatim** (`@"..."`), and **raw** (`"""..."""`) literals.
- Common methods (`Trim`, `Split`, `Replace`, `Contains`, …) return new values.
- Compare with `==` for value equality or **`Equals` + `StringComparison`** for case/culture control.
- Use **format specifiers** for numbers/dates and **`StringBuilder`** for heavy string building.

# Flash Cards

Q: What does it mean that C# strings are immutable?
A: Their characters can't change after creation. Methods like ToUpper or Replace return a new string; the original is unchanged.

Q: How do you keep the result of `s.ToUpper()`?
A: Assign it back or to a new variable, e.g. `s = s.ToUpper();` — the method's return value is the uppercased string.

Q: When should you use a raw string literal (""" ... """)?
A: For multi-line text containing quotes or backslashes, like embedded JSON, SQL, or file paths — it needs no escaping (C# 11+).

Q: How do you compare two strings ignoring case?
A: Use `string.Equals(a, b, StringComparison.OrdinalIgnoreCase)` (or another culture-aware comparison), rather than lowercasing both with ==.

Q: Why is repeated string concatenation in a large loop slow?
A: Because strings are immutable, each concatenation allocates a new string. StringBuilder uses one growable buffer instead.

Q: What does the format specifier :C do in `$"{value:C}"`?
A: It formats the value as currency using the current culture (e.g., $1,234.50).

# Exercises

### Easy
Read a full name, `Trim` it, and print it uppercased and lowercased. Confirm the original variable is
unchanged unless you reassign it.

### Medium
Read a comma-separated list of numbers (e.g. `3,7,2`), `Split` it, parse each with `int.TryParse`, and
print the total. Format the total with `:N0`.

### Challenging
Build a CSV string of 1,000 rows two ways — once with `+=` and once with `StringBuilder` — and compare
how the code looks (and, if you like, time them). Explain why the builder is preferred.

# Further Reading

- .NET — *Strings*: <https://learn.microsoft.com/dotnet/csharp/programming-guide/strings/>
- .NET — *String interpolation*: <https://learn.microsoft.com/dotnet/csharp/language-reference/tokens/interpolated>
- .NET — *Raw string literals*: <https://learn.microsoft.com/dotnet/csharp/programming-guide/strings/#raw-string-literals>
- .NET — *Comparing strings*: <https://learn.microsoft.com/dotnet/csharp/how-to/compare-strings>
- .NET — *`StringBuilder`*: <https://learn.microsoft.com/dotnet/api/system.text.stringbuilder>
