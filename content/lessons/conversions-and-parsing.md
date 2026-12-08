---
slug: conversions-and-parsing
title: "Conversions, parsing and casting"
topic: types-and-variables
kind: task
summary: "Convert between C# types safely using implicit widening, explicit casts, Convert helpers, and TryParse for user text."
goal: "Convert numeric types with casts and parse untrusted string input safely using TryParse."
requires: [value-and-reference-types]
aliases: [type-conversions-and-casting]
api: ["TryParse", "Convert", "(int)"]
tags: [casting, parsing, tryparse, conversions]
related: [built-in-types, strings-and-comparison]
---
## Why you need it

> **Key idea:** Use **implicit conversions** when no data can be lost, **casts** when narrowing numbers, and **`TryParse`** for text input.

At Corner Café, customers type `"4.75"` into a form or enter `"3"` cups at a terminal. That input arrives as a `string`, not a number.

You cannot multiply a `string` by a `decimal` in C#. You need safe ways to turn text into numbers and move between numeric types without crashing on typos.

## Implicit and explicit numeric conversions

> **Key idea:** Widening a smaller numeric type to a larger one happens automatically; narrowing requires an **explicit cast**.

> **Cast:** an explicit conversion syntax `(TargetType)value` that tells the compiler you accept potential precision loss or truncation.

Converting `int` to `decimal` or `long` never loses digits, so C# does it implicitly. Converting `double` or `decimal` down to `int` drops the fractional part, so you must write `(int)`.

| Conversion | Kind | What happens to `4.95` |
|---|---|---|
| `int` → `decimal` | Implicit | Exact widening (`4` becomes `4m`) |
| `double` → `int` | Explicit `(int)` | Truncates toward zero (`4.95` becomes `4`) |
| `Convert.ToInt32(4.95)` | Helper method | Rounds to nearest (`5`, banker's rounding on `.5`) |

> **You might think:** Casting `(int)4.95` rounds to `5`.
>
> **Actually:** Casting to `int` always **truncates** the decimal part, turning `4.95` into `4`. Use `Math.Round` or `Convert.ToInt32` when you want rounding.

## Parsing text safely with `TryParse`

> **Key idea:** Never call `int.Parse` or `decimal.Parse` on unvalidated user text; use **`TryParse`** so bad input never throws.

> **Parsing:** converting a text `string` (such as `"4.75"`) into a typed value (such as `decimal`).

`Parse` throws a `FormatException` if the user types `"latte"` instead of a price. `TryParse` returns `true` on success and writes the result into an `out` variable, or returns `false` cleanly on failure.

Pass `CultureInfo.InvariantCulture` when parsing prices with `.` decimal points so your code behaves the same on every machine worldwide.

```csharp
// Program.cs
using System.Globalization;

int cups = 3;
decimal total = cups; // implicit widening

double raw = 4.95;
int wholeDollars = (int)raw; // explicit cast truncates

string input = "4.75";
if (decimal.TryParse(input, CultureInfo.InvariantCulture, out decimal price))
{
    Console.WriteLine($"Parsed price: ${price:F2}");
}
Console.WriteLine($"Widened: {total}, Cast: {wholeDollars}");
```

**Result:**

```text
Parsed price: $4.75
Widened: 3, Cast: 4
```

## Try it

**Step 1.** Create `ParsePrice.cs` and run `dotnet run ParsePrice.cs`:

```csharp
// ParsePrice.cs
using System.Globalization;

string[] inputs = ["4.75", "oops", "2.50"];

foreach (string text in inputs)
{
    if (decimal.TryParse(text, CultureInfo.InvariantCulture, out decimal price))
    {
        Console.WriteLine($"Valid: ${price:F2}");
    }
    else
    {
        Console.WriteLine($"Skipped invalid price: {text}");
    }
}
```

**Result:**

```text
Valid: $4.75
Skipped invalid price: oops
Valid: $2.50
```

**Step 2.** Replace `"oops"` with `"-1.00"` and confirm `TryParse` succeeds unless you also check `price > 0m`.

## Common mistakes

- **Assigning a `decimal` to an `int` without a cast.** Writing `decimal d = 4.75m; int n = d;` fails with `error CS0266: Cannot implicitly convert type 'decimal' to 'int'. An explicit conversion exists (are you missing a cast?)`. Add `(int)d` or `Convert.ToInt32(d)`.
- **Calling `int.Parse` on user input without guarding it.** Passing `"latte"` crashes with `FormatException: The input string 'latte' was not in a correct format.` Use `int.TryParse` instead.
- **Casting a `string` with `(int)"42"`.** Casts only convert compatible types, not text. Always parse strings with `TryParse` or `Parse`.

## Recap

- Implicit conversions widen values without losing data (`int` to `decimal`).
- Explicit casts `(int)value` narrow values and truncate fractional digits.
- `Convert.ToInt32` rounds fractional numbers instead of truncating them.
- Use `TryParse` with `CultureInfo.InvariantCulture` to parse untrusted numeric strings safely.

**You have finished chapter 2.** Next, chapter 3 dives into immutable C# strings, safe text comparison, and building a café receipt formatter.
