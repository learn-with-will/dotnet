---
id: lesson-03
slug: variables-and-types
title: "Variables and Types"
level: beginner
order: 3
duration: 22
tags:
  - types
  - value-types
  - reference-types
  - var
  - conversions
summary: "How C# stores data: declaring variables, the crucial distinction between value types and reference types (and their copy semantics), the built-in types including when to use decimal, type inference with var, constants, and converting between types safely."
---

# Learning Objectives

By the end of this lesson you will be able to:

- Declare variables and use **type inference** with `var`.
- Explain the difference between **value types** and **reference types**, and how each is copied.
- Choose the right **built-in type** — including when to use `decimal` instead of `double`.
- Use **constants** and understand default values.
- Convert between types safely with casts, `Convert`, and `int.TryParse`.

# Why It Matters

Every program moves data around, and C# is **statically typed**: every variable has a type the
compiler knows and checks. Understanding types — especially value vs reference semantics — explains
why assignments and method calls behave the way they do, and prevents a whole category of surprising
bugs.

# Concept Explanation

### Declaring variables

A variable declaration is `type name = value;`

```csharp
int age = 30;
double price = 9.99;
bool isReady = true;
string name = "Ada";
```

The type comes first, then the name, then an optional initial value.

### Value types vs reference types

This is the most important idea in the lesson. Every C# type is either a **value type** or a
**reference type**, and the difference is **what a variable holds** and **what happens when you copy it**.

- A **value type** variable holds **the data itself**. Assigning it **copies the whole value**.
  Value types include the numeric types, `bool`, `char`, `enum`, and any `struct`.
- A **reference type** variable holds a **reference** (a handle) to an object stored elsewhere.
  Assigning it copies **the reference**, so both variables point at the **same** object. Reference
  types include `class`, `record` (class), arrays, `string`, and `object`.

```csharp
int a = 5;
int b = a;      // b gets a COPY of the value
b = 99;         // changing b does NOT affect a
// a is still 5

int[] x = { 1, 2, 3 };
int[] y = x;    // y copies the REFERENCE — same array
y[0] = 99;      // this changes the one shared array
// x[0] is now 99 too
```

> A common myth says "value types live on the stack." That's an oversimplification the official docs
> caution against — where data physically lives is an implementation detail. What you can rely on is
> the **copy semantics** above: value types copy the value; reference types copy the reference.

### The built-in types

The ones you'll use most:

| Type | Holds | Notes |
| ---- | ----- | ----- |
| `int` | whole numbers | 32-bit signed; the default for counting |
| `long` | large whole numbers | 64-bit signed |
| `double` | fractional numbers | fast, but binary floating point — **not exact** for decimals |
| `decimal` | fractional numbers | 128-bit, base-10 — **use for money** |
| `bool` | `true` / `false` | |
| `char` | a single character | `'A'` (single quotes) |
| `string` | text | `"hello"` (double quotes); reference type; immutable |

Use `decimal` for money and anything where exact decimal digits matter; use `double` for scientific
or graphics math where tiny rounding is fine.

### `var` and type inference

`var` lets the compiler **infer** the type from the right-hand side. It's still fully static and
typed — just less to write:

```csharp
var count = 10;          // inferred int
var title = "Welcome";   // inferred string
var prices = new List<decimal>();  // inferred List<decimal>
```

Use `var` when the type is obvious from the right side; write the explicit type when it aids clarity.

### Constants

`const` marks a value that never changes and is known at **compile time**:

```csharp
const double Pi = 3.14159;
```

(There's also `readonly` for values set once at run time, in constructors — more when we cover classes.)

### Converting between types

- **Implicit** conversions happen automatically when there's no data loss (e.g. `int` → `long`,
  `int` → `double`).
- **Explicit** conversions (casts) are required when data could be lost — you opt in with `(type)`:

  ```csharp
  double d = 9.7;
  int n = (int)d;   // 9 — the fraction is truncated, not rounded
  ```

- **Parsing text** to numbers: prefer **`TryParse`**, which returns `false` instead of throwing on
  bad input:

  ```csharp
  string input = "42";
  if (int.TryParse(input, out int value))
      Console.WriteLine(value + 1);   // 43
  else
      Console.WriteLine("Not a number");
  ```

### Nullable value types

Value types can't normally be `null`, but adding `?` makes a **nullable value type** that can:

```csharp
int? maybe = null;
maybe = 5;
```

`int?` is shorthand for `System.Nullable<int>`. (This is different from nullable *reference* types,
a later lesson.)

# Key Terminology

- **Statically typed** — types are known and checked at compile time.
- **Value type** — holds its data directly; copied by value (`struct`, `enum`, numbers, `bool`, `char`).
- **Reference type** — holds a reference to an object; copied by reference (`class`, array, `string`).
- **`var`** — infer the variable's type from its initializer (still statically typed).
- **`const`** — a compile-time constant that never changes.
- **Cast** — an explicit conversion `(type)value` used when data could be lost.
- **`TryParse`** — safe text-to-number conversion that returns success/failure instead of throwing.

# Options and Trade-offs

| Decision | Option A | Option B | How to choose |
| -------- | -------- | -------- | ------------- |
| Money/precision | `decimal` (exact base-10) | `double` (fast, approximate) | `decimal` for money/exact digits; `double` for scientific/graphics math. |
| Declaring | `var` (inferred) | explicit type | `var` when the type is obvious; explicit when it improves readability. |
| Text → number | `int.TryParse` (no throw) | `int.Parse` (throws on bad input) | `TryParse` for untrusted input; `Parse` only when you're sure it's valid. |

# Worked Example

Compute a price with tax, exactly, and read a quantity from the user safely:

```csharp
const decimal TaxRate = 0.08m;      // 'm' suffix = decimal literal
decimal unitPrice = 19.99m;

Console.Write("Quantity: ");
if (int.TryParse(Console.ReadLine(), out int qty))
{
    decimal subtotal = unitPrice * qty;
    decimal total = subtotal + subtotal * TaxRate;
    Console.WriteLine($"Total: {total:C}");   // :C = currency format
}
else
{
    Console.WriteLine("Please enter a whole number.");
}
```

Using `decimal` (not `double`) keeps the money math exact; `TryParse` handles bad input without
crashing; `:C` formats as currency.

# Real World Analogy

A **value type** is like handing someone a **photocopy** of a document: they can scribble on it and
your original is untouched. A **reference type** is like giving them the **address of a shared
whiteboard**: whatever they write there, you see too, because there's only one whiteboard.

# Examples

## Example 1 — Basic: copies don't alias

Assigning one `int` to another makes an independent copy — changing the second leaves the first
alone. This is why simple counters behave predictably.

**Why this works:** `int` is a value type, so `b = a` copies the number, not a shared location.

## Example 2 — Real-world: money needs `decimal`

A checkout that sums prices as `double` can end up a cent off due to binary rounding (e.g.
`0.1 + 0.2` isn't exactly `0.3`). Switching the money fields to `decimal` makes totals exact.

**Why this works:** `decimal` is base-10 with 28–29 significant digits, matching how currency works.

## Example 3 — Pitfall: casting loses data

`(int)9.7` gives `9`, not `10` — a cast to `int` **truncates**. A developer expecting rounding gets
wrong results.

**Why this bites:** casts are for opting into possible data loss. To round, call `Math.Round` first.

# Common Mistakes

- **Using `double` for money.** Use `decimal`; suffix literals with `m` (`19.99m`).
- **Assuming reference-type assignment makes a copy.** It copies the reference — both names share one object.
- **Using `int.Parse` on user input.** It throws on bad text; use `TryParse`.
- **Expecting a cast to round.** `(int)` truncates toward zero; use `Math.Round` to round.

# Best Practices

- Pick the **smallest correct** type: `int` for counts, `decimal` for money, `bool` for flags.
- Prefer `var` when the type is obvious; otherwise be explicit.
- Validate external input with `TryParse` and handle the failure path.
- Suffix literals to be explicit: `1.5m` (decimal), `1.5f` (float), `10L` (long).

# Summary

- C# is **statically typed**; every variable has a compiler-known type.
- **Value types** copy the value; **reference types** copy the reference (both names share one object).
- Don't rely on "value types live on the stack" — rely on the **copy semantics**.
- Use `decimal` for money, `double` for approximate math; `var` infers the type.
- Convert with implicit conversions, explicit **casts** (which can lose data), and **`TryParse`** for text.

# Flash Cards

Q: When you assign one reference-type variable to another, what gets copied?
A: The reference (the handle), not the object. Both variables then refer to the same object, so changes through one are visible through the other.

Q: When you assign one value-type variable to another, what gets copied?
A: The whole value. The two variables are independent; changing one does not affect the other.

Q: Why should money use decimal instead of double?
A: double is binary floating point and can't represent many decimal fractions exactly; decimal is base-10 and exact for currency digits.

Q: Is the claim "value types always live on the stack" reliable?
A: No — it's an oversimplification the docs warn against. Storage location is an implementation detail; rely on copy semantics instead.

Q: What does the cast (int)9.7 produce, and why?
A: 9 — casting a double to int truncates the fractional part (toward zero); it does not round.

Q: Why prefer int.TryParse over int.Parse for user input?
A: TryParse returns false on invalid input instead of throwing an exception, so you can handle bad input gracefully.

# Exercises

### Easy
Declare an `int`, `double`, `decimal`, `bool`, `char`, and `string` variable, then print each with a
label. Try using `var` for three of them.

### Medium
Write a program that reads two numbers as text, uses `TryParse` on both, and prints their sum — or a
friendly error if either isn't a number.

### Challenging
Demonstrate value vs reference copying: create an `int b = a` and change `b`; create an `int[] y = x`
and change `y[0]`. Print `a`/`b` and `x[0]`/`y[0]` and explain, in a comment, why one pair diverges
and the other doesn't.

# Further Reading

- .NET — *C# types and variables*: <https://learn.microsoft.com/dotnet/csharp/fundamentals/types/>
- .NET — *Value types*: <https://learn.microsoft.com/dotnet/csharp/language-reference/builtin-types/value-types>
- .NET — *Reference types*: <https://learn.microsoft.com/dotnet/csharp/language-reference/builtin-types/reference-types>
- .NET — *Built-in numeric types* (incl. `decimal`): <https://learn.microsoft.com/dotnet/csharp/language-reference/builtin-types/numeric-conversions>
- .NET — *Implicitly typed local variables (`var`)*: <https://learn.microsoft.com/dotnet/csharp/programming-guide/classes-and-structs/implicitly-typed-local-variables>
