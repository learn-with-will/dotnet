---
id: lesson-11
slug: structs-and-records
title: "Structs and Records"
level: intermediate
order: 11
duration: 22
tags:
  - struct
  - record
  - value-equality
  - immutability
  - value-types
summary: "Two ways to model data beyond classes: structs as lightweight value types with copy semantics, and records for concise, immutable types with built-in value equality and with-expressions — including record struct and the difference between reference and value equality."
---

# Learning Objectives

By the end of this lesson you will be able to:

- Define a **`struct`** and explain when a value type is appropriate.
- Use **`record`** types for concise data models with **value equality**.
- Create modified copies with **`with`** expressions.
- Distinguish **reference equality** from **value equality**.
- Choose between **class**, **struct**, **record (class)**, and **record struct**.

# Why It Matters

Not everything should be a mutable `class`. Small values (a point, a money amount) are cleaner as
**structs**; data-centric types (a DTO, a coordinate, an event) are cleaner as **records**, which give
you equality, `ToString`, and immutability nearly for free. Choosing the right shape makes code shorter
and less bug-prone.

# Concept Explanation

### Structs are value types

A **`struct`** is a **value type**: it's copied by value (like `int`), and two struct variables are
independent. Use structs for **small, immutable** values:

```csharp
public readonly struct Point(int X, int Y)
{
    public int X { get; } = X;
    public int Y { get; } = Y;
    public override string ToString() => $"({X}, {Y})";
}

Point a = new(1, 2);
Point b = a;        // COPY of the value
// changing b would not affect a
```

Marking a struct **`readonly`** makes it immutable, which is the recommended default for structs.

### class vs struct (recap)

- **`class`** — reference type; variables share one object; good for larger, identity-having,
  mutable objects.
- **`struct`** — value type; each variable is an independent copy; good for small, immutable values.

Guideline: prefer a `struct` only for small types (roughly ≤ 16 bytes) that are logically a single
value and don't need inheritance.

### Records — value equality for free

A **`record`** (introduced in **C# 9**) is a reference type designed for data. Its standout feature is
**value-based equality**: two records are equal if their contents match, not their references. The
concise **positional** form generates a constructor, read-only properties, `ToString`, and equality:

```csharp
public record Person(string Name, int Age);

var p1 = new Person("Ada", 36);
var p2 = new Person("Ada", 36);
Console.WriteLine(p1 == p2);         // True — same values
Console.WriteLine(p1);               // Person { Name = Ada, Age = 36 }
```

Compare that to a `class`, where `p1 == p2` would be `False` unless you wrote equality yourself.

### `with` expressions

Records are meant to be **immutable**. To "change" one, make a **copy with modifications** using
`with`:

```csharp
var older = p1 with { Age = 37 };   // new Person("Ada", 37); p1 unchanged
```

### record struct

Since **C# 10**, you can declare a **`record struct`** — a value type with record features (value
equality, `ToString`, `with`):

```csharp
public readonly record struct Money(decimal Amount, string Currency);
```

Use `record struct` for small value-like data; `record` (class) for larger data objects.

### Reference vs value equality

- **Reference equality** — are these the *same object*? (Default for classes; `object.ReferenceEquals`.)
- **Value equality** — do these have the *same contents*? (Default for records and value types.)

# Key Terminology

- **`struct`** — a value type; copied by value; best small and `readonly`.
- **`record`** — a reference type with value equality, `ToString`, and `with` (C# 9).
- **`record struct`** — a value type with record features (C# 10).
- **Value equality** — equal when contents match.
- **Reference equality** — equal when they're the same object in memory.
- **`with` expression** — creates a copy of a record with some properties changed.
- **Positional record** — the concise `record Person(string Name, int Age)` form.

# Options and Trade-offs

| Type | Semantics | Equality | Best for |
| ---- | --------- | -------- | -------- |
| `class` | reference | reference (by default) | Larger, identity-bearing, mutable objects |
| `struct` | value (copy) | value | Small, immutable single values (Point, Money) |
| `record` (class) | reference | **value** | Immutable data objects/DTOs where content equality matters |
| `record struct` | value (copy) | value | Small value-like data with record conveniences |

# Worked Example

Model money as an immutable value with equality and safe "edits":

```csharp
public readonly record struct Money(decimal Amount, string Currency)
{
    public Money Add(Money other) =>
        Currency == other.Currency
            ? this with { Amount = Amount + other.Amount }
            : throw new InvalidOperationException("Currency mismatch");

    public override string ToString() => $"{Amount:N2} {Currency}";
}

var five = new Money(5m, "USD");
var alsoFive = new Money(5m, "USD");
Console.WriteLine(five == alsoFive);          // True (value equality)

var eight = five.Add(new Money(3m, "USD"));
Console.WriteLine(eight);                      // 8.00 USD
Console.WriteLine(five);                        // 5.00 USD (unchanged)
```

Value equality makes `five == alsoFive` true; `with` produces a new `Money` for the sum while the
original stays intact.

# Real World Analogy

A **record** is like a **printed receipt**: two receipts with identical line items are "the same" for
all practical purposes (value equality), and to correct one you print a new receipt with the change
(`with`) rather than scribbling on the original (immutability). A **class** is more like a **person**:
two people named "Ada" are still two different people (reference identity).

# Examples

## Example 1 — Basic: value equality out of the box

`record Coordinate(double Lat, double Lng);` gives you `==`, `Equals`, `GetHashCode`, and a readable
`ToString` automatically — no boilerplate.

**Why this works:** the compiler synthesizes value-based equality and formatting for records.

## Example 2 — Real-world: immutable DTOs

An API response modeled as a `record` is safe to pass around and cache because it can't be mutated
underneath you; updates create new records with `with`.

**Why this works:** immutability removes a class of aliasing bugs and makes equality meaningful.

## Example 3 — Pitfall: a big mutable struct

Making a large, mutable type a `struct` causes surprises: it's copied on every assignment and method
call, so "changes" made to a copy don't stick, and copying is costly.

**Why this bites:** value semantics copy the whole struct. Keep structs small and `readonly`; use a
`class`/`record` for larger or mutable data.

# Common Mistakes

- **Expecting class instances to be value-equal.** Two `class` objects with equal fields are `!=` by
  default; use a `record` for value equality.
- **Large or mutable structs.** They copy expensively and mutations on copies are lost.
- **Trying to mutate a record.** Records are meant to be immutable; use `with` to copy-and-change.
- **Overusing structs.** When in doubt, use a `class`/`record`; reach for `struct` only for small values.

# Best Practices

- Use **records** for data-centric, immutable types where **value equality** is natural.
- Keep **structs small and `readonly`**; treat them as single values.
- Use **`with`** to evolve immutable data instead of mutating.
- Override or rely on generated **`ToString`** for readable logs/tests.

# Summary

- **`struct`** = value type (copied by value); best **small and `readonly`**.
- **`record`** = reference type with **value equality**, `ToString`, and `with` (C# 9); **`record
  struct`** is the value-type variant (C# 10).
- **Value equality** compares contents; **reference equality** compares identity.
- Use **`with`** to copy-and-modify immutable data.
- Choose class/struct/record/record struct by semantics, size, and whether content equality matters.

# Flash Cards

Q: How is a struct different from a class?
A: A struct is a value type copied by value (each variable is independent); a class is a reference type where variables share one object.

Q: What is the standout feature of a record compared to a class?
A: Value-based equality — two records with equal contents are equal (==), and you also get ToString and with-expressions generated for you.

Q: What does a `with` expression do?
A: Creates a copy of a record with specified properties changed, leaving the original unchanged (supporting immutability).

Q: What's the difference between reference equality and value equality?
A: Reference equality asks whether two variables point to the same object; value equality asks whether their contents are the same.

Q: When did record struct arrive, and when would you use it?
A: C# 10. Use it for small, value-like data that should be a value type but still benefit from record features (value equality, ToString, with).

Q: Why should structs be kept small and readonly?
A: Because they're copied on every assignment/call; large or mutable structs copy expensively and mutations on copies don't persist.

# Exercises

### Easy
Define `record Book(string Title, string Author)`. Create two equal books and print whether `==`
returns true. Print one book to see the generated `ToString`.

### Medium
Create a `readonly record struct Temperature(double Celsius)` with a computed `Fahrenheit` property. Use
`with` to make a copy 5°C warmer and print both.

### Challenging
Model a `record Address(string Street, string City, string Zip)`. Given an address, produce a corrected
copy with a new Zip using `with`, and demonstrate that the original is unchanged and that two addresses
with identical fields are equal. Explain why a `class` wouldn't behave this way by default.

# Further Reading

- .NET — *Structure types*: <https://learn.microsoft.com/dotnet/csharp/language-reference/builtin-types/struct>
- .NET — *Records*: <https://learn.microsoft.com/dotnet/csharp/language-reference/builtin-types/record>
- .NET — *Choosing between class and struct*: <https://learn.microsoft.com/dotnet/standard/design-guidelines/choosing-between-class-and-struct>
- .NET — *`with` expressions*: <https://learn.microsoft.com/dotnet/csharp/language-reference/operators/with-expression>
- .NET — *Equality comparisons*: <https://learn.microsoft.com/dotnet/csharp/programming-guide/statements-expressions-operators/equality-comparisons>
