---
id: lesson-12
slug: enums-and-pattern-matching
title: "Enums and Pattern Matching"
level: intermediate
order: 12
duration: 22
tags:
  - enums
  - pattern-matching
  - switch-expression
  - flags
  - is
summary: "Naming a fixed set of options with enums (including [Flags] for bit combinations), then C#'s powerful pattern matching: the is operator, switch expressions, and type, property, relational, logical, and list patterns with when guards."
---

# Learning Objectives

By the end of this lesson you will be able to:

- Define **enums** and use them instead of "magic" numbers or strings.
- Combine options with **`[Flags]`** enums and bitwise operators.
- Match values with the **`is`** operator and **`switch` expressions**.
- Use **type**, **property**, **relational**, **logical**, and **list** patterns.
- Add conditions to patterns with **`when`** guards.

# Why It Matters

Enums make a limited set of choices (order status, log level, direction) explicit and type-safe.
**Pattern matching** then lets you branch on those values — and on the shape of data — clearly and
safely. Modern C# leans heavily on patterns; they replace long `if` ladders with concise, readable
expressions.

# Concept Explanation

### Enums

An **enum** is a type with a fixed set of named constants. Under the hood each has an integer value
(starting at 0):

```csharp
public enum OrderStatus { Pending, Paid, Shipped, Delivered, Cancelled }

OrderStatus status = OrderStatus.Paid;
if (status == OrderStatus.Paid)
    Console.WriteLine("Ready to ship");
```

Enums beat raw ints/strings: they document intent, restrict values, and give you IntelliSense. The
**default** value of an enum is `0` (here `Pending`) — choose the 0 member deliberately.

### `[Flags]` enums

When options can be **combined**, mark the enum `[Flags]` and give each member a distinct power of two,
then combine with `|` and test with `HasFlag`:

```csharp
[Flags]
public enum Permissions { None = 0, Read = 1, Write = 2, Delete = 4 }

var p = Permissions.Read | Permissions.Write;   // Read + Write
Console.WriteLine(p.HasFlag(Permissions.Write)); // True
```

### Pattern matching with `is`

The **`is`** operator tests a value against a **pattern** and can bind a variable:

```csharp
object obj = "hello";
if (obj is string s)                 // type pattern, binds s
    Console.WriteLine(s.Length);     // 5
```

### `switch` expressions with patterns

A **`switch` expression** returns a value; each arm is a pattern:

```csharp
string Describe(OrderStatus s) => s switch
{
    OrderStatus.Pending   => "Waiting for payment",
    OrderStatus.Paid      => "Preparing",
    OrderStatus.Shipped or OrderStatus.Delivered => "On its way or arrived",
    _                     => "Closed",
};
```

`_` is the **discard** (default) arm. A switch expression should be **exhaustive** — the compiler warns
if you might miss a case.

### More patterns

```csharp
decimal Fee(decimal amount) => amount switch
{
    < 0        => throw new ArgumentException("negative"), // relational pattern
    0          => 0m,
    <= 100     => 5m,                                       // relational
    > 100 and <= 1000 => 15m,                               // logical 'and'
    _          => 30m,
};
```

- **Relational patterns:** `< 0`, `>= 100`, etc.
- **Logical patterns:** combine with `and`, `or`, `not`.
- **Property patterns:** match on members — `person is { Age: >= 18 }`.
- **List patterns** (**C# 11**): match a sequence — `array is [1, 2, ..]`.

### `when` guards

Add an extra condition to an arm with `when`:

```csharp
string Tier(Customer c) => c switch
{
    { Orders: > 100 } when c.IsActive => "VIP",
    { Orders: > 0 }                   => "Regular",
    _                                 => "New",
};
```

# Key Terminology

- **Enum** — a type with a fixed set of named integer constants.
- **`[Flags]` enum** — an enum whose values (powers of two) can be combined with bitwise operators.
- **Pattern** — a test of a value's type/shape/value, optionally binding a variable.
- **`is` operator** — tests a value against a pattern.
- **`switch` expression** — returns a value by matching patterns (`_` = default/discard).
- **Property / relational / logical / list patterns** — match members, comparisons, combinations, sequences.
- **`when` guard** — an extra boolean condition on a switch arm.

# Options and Trade-offs

| Decision | Option A | Option B | How to choose |
| -------- | -------- | -------- | ------------- |
| Fixed choices | **enum** | strings/ints | Enums for a known, closed set (type-safe, self-documenting); strings only for open/dynamic sets. |
| Branching | **`switch` expression** | `if`/`else` ladder | Switch expression when each branch returns a value and cases are discrete; `if` for complex, unrelated conditions. |
| Combinable options | **`[Flags]` enum** | several `bool`s | Flags when options are naturally a set you pass around together. |

# Worked Example

Compute a shipping label from an order's status and weight using patterns:

```csharp
public enum OrderStatus { Pending, Paid, Shipped, Delivered, Cancelled }
public record Order(OrderStatus Status, double WeightKg);

string Label(Order o) => o switch
{
    { Status: OrderStatus.Cancelled }          => "Do not ship",
    { Status: OrderStatus.Pending }            => "Awaiting payment",
    { WeightKg: > 20 }                          => "Freight",
    { WeightKg: > 0 and <= 20 }                 => "Standard parcel",
    _                                          => "Check order",
};

Console.WriteLine(Label(new Order(OrderStatus.Paid, 5)));       // Standard parcel
Console.WriteLine(Label(new Order(OrderStatus.Paid, 25)));      // Freight
Console.WriteLine(Label(new Order(OrderStatus.Cancelled, 5)));  // Do not ship
```

Property patterns (`{ Status: ... }`, `{ WeightKg: ... }`) and relational/logical patterns replace a
tangle of nested `if`s with one readable expression.

# Real World Analogy

Pattern matching is a **mail-sorting machine**. Each parcel (value) drops through a series of shaped
slots (patterns): "is it a letter?", "over 20 kg?", "cancelled?". The first slot it fits determines
where it goes. `when` is an inspector adding a rule ("only if the address is valid").

# Examples

## Example 1 — Basic: replace magic strings

Using `LogLevel.Warning` instead of the string `"warning"` prevents typos, enables IntelliSense, and
limits values to the valid set.

**Why this works:** the compiler enforces the enum's fixed options; a mistyped string wouldn't be caught.

## Example 2 — Real-world: tiered pricing

A `switch` expression with relational patterns (`<= 100`, `> 100 and <= 1000`) maps an amount to a fee
in one clear place, easy to read and change.

**Why this works:** relational + logical patterns express numeric ranges directly.

## Example 3 — Pitfall: casting an invalid number to an enum

`(OrderStatus)99` compiles and produces an enum value that isn't any named member. Later code assuming
only valid members misbehaves.

**Why this bites:** enums are just integers underneath; validate external input with
`Enum.IsDefined` before trusting a cast.

# Common Mistakes

- **Assuming the default enum value is safe.** The default is `0`; make the 0 member sensible (e.g. `Unknown`/`None`).
- **Casting arbitrary ints to enums.** Use `Enum.TryParse`/`Enum.IsDefined` for external input.
- **Non-exhaustive switch expressions.** Handle all cases or include a `_` arm (heed the compiler warning).
- **Forgetting powers of two in `[Flags]`.** Overlapping values break bitwise combinations.

# Best Practices

- Prefer **enums** over magic numbers/strings for fixed option sets.
- Use **`switch` expressions** with patterns instead of long `if`/`else` chains that return a value.
- Make switch expressions **exhaustive**; keep a `_` arm for safety.
- Validate enum values from untrusted sources with **`Enum.IsDefined`/`TryParse`**.

# Summary

- **Enums** name a fixed set of integer constants (default value `0`); **`[Flags]`** enables combinable options.
- **Pattern matching** (`is`, `switch` expression) branches on type, value, and shape concisely.
- Use **type**, **property**, **relational** (`< >`), **logical** (`and`/`or`/`not`), and **list** patterns.
- Add conditions with **`when`**; keep switch expressions **exhaustive**.
- Validate enum values that come from outside your program.

# Flash Cards

Q: What is an enum and what is its default value?
A: A type with a fixed set of named integer constants. Its default is 0, so make the member with value 0 a sensible default (e.g., None/Unknown).

Q: What does the [Flags] attribute enable, and how are members numbered?
A: It marks an enum whose values can be combined bitwise (with | ) and tested with HasFlag; each member should be a distinct power of two.

Q: What does the `is` operator do in pattern matching?
A: It tests a value against a pattern (e.g., a type pattern) and can bind a matching variable, like `if (obj is string s)`.

Q: What makes a switch expression different from a switch statement?
A: A switch expression returns a value using `=>` arms and `_` for the default, and the compiler encourages it to be exhaustive.

Q: Give an example of a relational pattern combined with a logical pattern.
A: `amount switch { > 100 and <= 1000 => 15m, ... }` — matches values greater than 100 and at most 1000.

Q: Why can casting an arbitrary int to an enum be dangerous?
A: Enums are integers underneath, so `(Status)99` yields a value that matches no named member; validate with Enum.IsDefined before trusting external input.

# Exercises

### Easy
Define an enum `Direction { North, East, South, West }`. Write a method that returns the opposite
direction using a `switch` expression.

### Medium
Create a `[Flags]` enum `Days` (Mon=1, Tue=2, …). Combine a few days with `|`, then check with
`HasFlag` whether a given day is included.

### Challenging
Model `record Shape` variants (e.g., `record Circle(double R) : Shape;`, `record Rect(double W, double
H) : Shape;` with an abstract `record Shape;`). Write an `Area(Shape s)` method using a `switch`
expression with type patterns, and add a `when` guard that flags degenerate shapes (zero size).

# Further Reading

- .NET — *Enumeration types*: <https://learn.microsoft.com/dotnet/csharp/language-reference/builtin-types/enum>
- .NET — *Pattern matching overview*: <https://learn.microsoft.com/dotnet/csharp/fundamentals/functional/pattern-matching>
- .NET — *Patterns (language reference)*: <https://learn.microsoft.com/dotnet/csharp/language-reference/operators/patterns>
- .NET — *The `switch` expression*: <https://learn.microsoft.com/dotnet/csharp/language-reference/operators/switch-expression>
- .NET — *`[Flags]` enumerations*: <https://learn.microsoft.com/dotnet/dotnet-api/system.flagsattribute>
