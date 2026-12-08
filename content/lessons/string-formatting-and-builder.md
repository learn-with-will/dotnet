---
slug: string-formatting-and-builder
title: "String formatting and StringBuilder"
topic: strings-and-text
kind: task
summary: "Format aligned columns with string interpolation, write clean multi-line raw string literals, and build repeated text with StringBuilder."
goal: "Format numbers and columns using C# string interpolation, raw string literals, and StringBuilder."
requires: [strings-and-comparison]
aliases: [string-interpolation-and-literals, stringbuilder-for-loops]
api: ['$"..."', '"""..."""', "StringBuilder"]
tags: [strings, interpolation, stringbuilder, formatting]
related: [strings-and-comparison, project-receipt-formatter]
---
## Why you need it

> **Key idea:** Use **string interpolation** for readable formatting, **raw string literals** for multi-line blocks, and **`StringBuilder`** inside loops.

Corner Café prints receipts with aligned dollar columns and builds multi-line order summaries. Concatenating strings with `+` inside a loop allocates a brand-new string on every step.

## String interpolation and alignment

> **String interpolation:** embedding expressions inside `$"..."` so C# formats and joins them into one string.

Inside `{expr,alignment:format}`, a negative alignment (`-12`) pads right to left-align, and a positive alignment (`6`) right-aligns. Adding `:F2` fixes two decimal places.

```csharp
// Program.cs
string item = "Mocha";
decimal price = 5.25m;

Console.WriteLine($"{item,-12} ${price,6:F2}");
```

**Result:**

```text
Mocha        $  5.25
```

## Raw string literals

> **Key idea:** Wrap multi-line text or JSON in **`"""..."""`** (C# 11+) so quotes need zero backslash escaping.

> **Raw string literal:** a string bounded by three or more quotes (`"""`) that keeps line breaks and ignores escape sequences.

The closing `"""` sets the indentation baseline, so C# strips shared leading spaces automatically:

```csharp
// Program.cs
string json = """
    {
      "drink": "Mocha",
      "price": 5.25
    }
    """;

Console.WriteLine(json);
```

**Result:**

```text
{
  "drink": "Mocha",
  "price": 5.25
}
```

## Building text in loops with `StringBuilder`

> **You might think:** Using `text += line` in a `for` loop only edits `text` in place.
>
> **Actually:** Because strings are immutable, `+=` inside a loop copies the growing string again and again. Use `StringBuilder` from `System.Text` when building text in a loop.

> **`StringBuilder`:** a mutable buffer class in `System.Text` that appends characters efficiently before producing one final `string`.

```csharp
// Program.cs
using System.Text;

var sb = new StringBuilder();
for (int i = 1; i <= 3; i++)
{
    sb.AppendLine($"Cup #{i}: Mocha");
}

Console.Write(sb.ToString());
```

**Result:**

```text
Cup #1: Mocha
Cup #2: Mocha
Cup #3: Mocha
```

## Try it

**Step 1.** Create `Ticket.cs` and run `dotnet run Ticket.cs`:

```csharp
// Ticket.cs
using System.Text;

var ticket = new StringBuilder();
ticket.AppendLine("=== KITCHEN TICKET ===");
ticket.AppendLine($"{"Espresso",-15} x{2}  ${6.00m,7:F2}");
ticket.AppendLine($"{"Oat Latte",-15} x{1}  ${4.75m,7:F2}");

Console.Write(ticket.ToString());
```

**Result:**

```text
=== KITCHEN TICKET ===
Espresso        x2  $   6.00
Oat Latte       x1  $   4.75
```

**Step 2.** Add a third line for `Mocha` at `$5.25` and check that all dollar columns align.

## Common mistakes

- **Using `+=` in a large loop.** Repeating `report += line;` allocates and copies memory on every iteration. Switch to `StringBuilder` whenever a loop builds text.
- **Forgetting `using System.Text;`.** `StringBuilder` lives in `System.Text`, which is not in the default console implicit usings.
- **Leaving text on the same line as opening `"""`.** Multi-line raw string literals require a newline right after the opening `"""` and before the closing `"""`.

## Recap

- Use `$"..."` with `,alignment` and `:format` specifiers (such as `${price,6:F2}`) to align columns cleanly.
- Use `"""..."""` raw string literals for multi-line text, JSON, or strings full of quotes.
- Use `StringBuilder` (`System.Text`) when appending strings inside loops, then call `.ToString()`.

**You now have all the string formatting tools.** Next, lesson 3.3 combines `decimal` math and aligned interpolation in the café receipt formatter project.
