---
slug: switch-expressions
title: "Switch statements and expressions"
topic: control-flow
kind: task
summary: "Match drink sizes, ranges, and conditions cleanly with C# switch expressions, relational patterns, and exhaustive defaults."
goal: "Replace verbose if/else chains with concise C# switch expressions and handle unmatched inputs safely."
requires: [operators-and-conditionals]
aliases: [switch-statements-and-expressions]
api: ["switch", "when", "_"]
tags: [switch, control-flow, pattern-matching, branching]
related: [operators-and-conditionals, pattern-matching-guide]
---
## Why you need it

> **Key idea:** A **`switch` expression** maps an input directly to a result in one compact, compiler-checked table.

Corner Café prices drinks by size (`"S"`, `"M"`, `"L"`) and assigns baristas to shifts by hour of the day. Writing five `else if` blocks for every lookup quickly clutters your code.

## `switch` statements versus `switch` expressions

> **Key idea:** Use a **`switch` statement** to run multi-line actions, and a **`switch` expression** when every branch returns one value.

> **Switch expression:** an expression (`value switch { ... }`) that evaluates a matching arm and returns a single result.

Notice the syntax difference: in a `switch` expression, `switch` comes *after* the variable, each arm uses `=>`, arms are separated by commas, and `_` is the catch-all discard arm.

| Form | Best for | Default syntax |
|---|---|---|
| `switch (size)` statement | Multi-line side effects | `default: ... break;` |
| `size switch { ... }` expression | Computing one value cleanly | `_ => ...` |

```csharp
// Program.cs
string size = "L";
decimal price = size switch
{
    "S" => 3.50m,
    "M" => 4.25m,
    "L" => 5.00m,
    _ => throw new ArgumentOutOfRangeException(nameof(size), "Unknown size")
};
Console.WriteLine($"Size {size}: ${price:F2}");
```

**Result:**

```text
Size L: $5.00
```

## Matching numeric ranges cleanly

> **Key idea:** Combine **`>=`**, **`<`**, and **`and`** inside a `switch` expression to match numeric ranges without repetitive variable names.

```csharp
// Program.cs
int hour = 15;
string shift = hour switch
{
    >= 6 and < 12 => "Morning rush",
    >= 12 and < 17 => "Afternoon",
    >= 17 and <= 21 => "Evening",
    _ => "Closed"
};

Console.WriteLine($"Hour {hour}: {shift}");
```

**Result:**

```text
Hour 15: Afternoon
```

> **You might think:** Leaving out the `_` arm is harmless because C# will just return `null` or `0`.
>
> **Actually:** The compiler emits `warning CS8509` if your `switch` expression misses values, and an unmatched input throws `SwitchExpressionException` at runtime.

## Try it

**Step 1.** Create `SizePricer.cs` and run `dotnet run SizePricer.cs`:

```csharp
// SizePricer.cs
string[] sizes = ["S", "M", "L", "XL"];

foreach (string s in sizes)
{
    string label = s switch
    {
        "S" => "Small ($3.50)",
        "M" => "Medium ($4.25)",
        "L" => "Large ($5.00)",
        _ => $"Unsupported size: {s}"
    };
    Console.WriteLine(label);
}
```

**Result:**

```text
Small ($3.50)
Medium ($4.25)
Large ($5.00)
Unsupported size: XL
```

**Step 2.** Remove the `_ =>` arm temporarily and observe compiler warning `CS8509` in the build output.

## Common mistakes

- **Omitting the `_` catch-all arm.** Missing cases trigger `warning CS8509: The switch expression does not handle all possible values of its input type (it is not exhaustive)` and throw `SwitchExpressionException` at run time.
- **Forgetting `break;` in a classic `switch` statement.** Unlike C or C++, C# forbids falling through non-empty `case` blocks (`CS0163`). End each case with `break;` or `return;`.
- **Putting a general arm before a specific one.** C# evaluates `switch` arms from top to bottom and stops on the first match, so list specific cases before `_`.

## Recap

- Prefer `switch` expressions (`value switch { ... }`) when computing a value from discrete cases or numeric ranges.
- Separate arms with commas, use `=>`, and end with a `_` discard arm so every case is covered.
- Use relational patterns (`>= 6 and < 12`) to match ranges cleanly without repeating the variable name.
- Use a classic `switch` statement only when arms execute multiple statements.

**You now know how to write clean `switch` expressions.** Next, lesson 4.3 loops through café menus and repeating tasks with `for`, `foreach`, `while`, and `do...while`.
