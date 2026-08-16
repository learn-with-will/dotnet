---
id: lesson-04
slug: operators-and-control-flow
title: "Operators and Control Flow"
level: beginner
order: 4
duration: 20
tags:
  - operators
  - control-flow
  - if
  - switch
  - loops
summary: "Making programs decide and repeat: arithmetic, comparison, and logical operators (with integer-division and short-circuit gotchas), if/else and the ternary operator, switch statements and modern switch expressions, and the four loops plus break and continue."
---

# Learning Objectives

By the end of this lesson you will be able to:

- Use **arithmetic**, **comparison**, and **logical** operators correctly (including `%` and integer division).
- Branch with **`if`/`else`** and the **conditional (ternary)** operator.
- Choose between a **`switch` statement** and a **`switch` expression**.
- Repeat work with **`for`**, **`foreach`**, **`while`**, and **`do-while`** loops.
- Control loops with **`break`** and **`continue`**.

# Why It Matters

Straight-line code that runs top to bottom can't do much. **Control flow** — deciding and repeating —
is what turns a list of statements into a program that reacts to data. These constructs appear in
every method you'll ever write.

# Concept Explanation

### Operators

- **Arithmetic:** `+ - * / %`. Watch two things: **integer division** discards the remainder
  (`5 / 2` is `2`, not `2.5`), and `%` (**modulo**) gives the remainder (`5 % 2` is `1`).
- **Comparison:** `==` `!=` `<` `>` `<=` `>=` — each produces a `bool`.
- **Logical:** `&&` (and), `||` (or), `!` (not). `&&` and `||` **short-circuit**: they stop
  evaluating as soon as the result is known.
- **Assignment & compound:** `=`, and shorthands like `+=`, `-=`, `*=`. **Increment/decrement:**
  `++` and `--`.

```csharp
int total = 5 / 2;      // 2  (integer division)
int rest  = 5 % 2;      // 1  (remainder)
bool ok   = age >= 18 && hasTicket;   // both must be true
```

### Making decisions with `if`

```csharp
if (score >= 90)
    Console.WriteLine("A");
else if (score >= 80)
    Console.WriteLine("B");
else
    Console.WriteLine("C or below");
```

The condition must be a **`bool`**. (Unlike some languages, you can't use a number as a condition.)

### The conditional (ternary) operator

For a quick either/or **value**, `condition ? whenTrue : whenFalse`:

```csharp
string label = age >= 18 ? "adult" : "minor";
```

### `switch` statement

Good when one value has many cases:

```csharp
switch (day)
{
    case "Sat":
    case "Sun":
        Console.WriteLine("Weekend");
        break;
    default:
        Console.WriteLine("Weekday");
        break;
}
```

Each `case` needs a `break` (or other jump); C# doesn't fall through non-empty cases silently.

### `switch` expression

Since **C# 8**, a `switch` **expression** returns a value with less ceremony — `=>` per arm and `_`
for the default:

```csharp
string kind = day switch
{
    "Sat" or "Sun" => "Weekend",
    _              => "Weekday",
};
```

We'll go deeper on this in the pattern-matching lesson.

### Loops

- **`for`** — when you know the count or need an index:

  ```csharp
  for (int i = 0; i < 5; i++)
      Console.WriteLine(i);   // 0 1 2 3 4
  ```

- **`foreach`** — iterate every item in a collection (no index needed):

  ```csharp
  foreach (string name in names)
      Console.WriteLine(name);
  ```

- **`while`** — repeat while a condition holds (may run zero times):

  ```csharp
  while (!done) { /* ... */ }
  ```

- **`do-while`** — like `while`, but the body always runs **at least once** (condition checked after).

### `break` and `continue`

`break` exits the loop entirely; `continue` skips to the next iteration:

```csharp
foreach (int n in numbers)
{
    if (n < 0) continue;   // skip negatives
    if (n > 100) break;    // stop at the first big number
    Console.WriteLine(n);
}
```

# Key Terminology

- **Operator** — a symbol that computes a value (`+`, `==`, `&&`, …).
- **Integer division** — dividing two integers discards the remainder.
- **Modulo (`%`)** — the remainder of a division.
- **Short-circuit** — `&&`/`||` stop early once the result is determined.
- **Conditional (ternary) operator** — `?:`, chooses between two values.
- **`switch` statement** vs **`switch` expression** — the classic form vs the value-returning form.
- **`break` / `continue`** — exit a loop / skip to the next iteration.

# Options and Trade-offs

| Decision | Option A | Option B | How to choose |
| -------- | -------- | -------- | ------------- |
| Branching | `if`/`else if` | `switch` | `if` for ranges/complex conditions; `switch` for one value with many discrete cases. |
| switch style | `switch` **statement** | `switch` **expression** | Statement when arms *do* things (side effects); expression when each arm *produces a value*. |
| Loop | `for` | `foreach` | `for` when you need an index or a count; `foreach` to visit every item simply. |
| Value choice | ternary `?:` | full `if` | Ternary for a short inline value; `if` when the branches run statements. |

# Worked Example

Classic **FizzBuzz** — prints numbers 1–15, but "Fizz" for multiples of 3, "Buzz" for 5, "FizzBuzz"
for both:

```csharp
for (int i = 1; i <= 15; i++)
{
    string output = (i % 3, i % 5) switch
    {
        (0, 0) => "FizzBuzz",
        (0, _) => "Fizz",
        (_, 0) => "Buzz",
        _      => i.ToString(),
    };
    Console.WriteLine(output);
}
```

This combines a `for` loop, the modulo operator, and a `switch` expression matching a tuple of both
remainders — concise and readable.

# Real World Analogy

Control flow is a **flowchart** made real. `if` is a fork in the road; a `switch` is a roundabout with
labeled exits; a loop is a roundabout you keep circling until a sign (`break`) sends you off or a
detour (`continue`) skips the next block.

# Examples

## Example 1 — Basic: even or odd

`n % 2 == 0` is `true` for even numbers. A single `if`/`else` prints which it is.

**Why this works:** `%` gives the remainder; a remainder of 0 means the number divides evenly by 2.

## Example 2 — Real-world: input validation loop

A `do-while` keeps asking for a value until it's valid, guaranteeing the prompt shows at least once:

```csharp
int n;
do { Console.Write("Enter 1-10: "); }
while (!int.TryParse(Console.ReadLine(), out n) || n < 1 || n > 10);
```

**Why this works:** `do-while` checks the condition *after* the body, which fits "ask, then validate".

## Example 3 — Pitfall: integer division surprise

`double average = sum / count;` where `sum` and `count` are `int` computes an **integer** division
first, then converts — so `7 / 2` becomes `3.0`, not `3.5`.

**Why this bites:** the division happens in `int` before the assignment. Fix it by making one operand
a `double`: `(double)sum / count`.

# Common Mistakes

- **Using `=` instead of `==`** in a condition. `=` assigns; `==` compares. (The compiler usually
  catches this because a condition must be `bool`.)
- **Forgetting integer division.** `1 / 2` is `0`. Cast an operand to `double` for a fractional result.
- **Missing `break` in a `switch` statement.** Non-empty cases require a jump; the compiler enforces it.
- **Off-by-one loops.** `i <= n` vs `i < n` — decide whether the last index is included.

# Best Practices

- Keep conditions readable; extract complex ones into a well-named `bool` variable.
- Prefer `foreach` unless you truly need the index.
- Use a `switch` **expression** when every arm just returns a value.
- Avoid deep nesting: return early or use `continue` to reduce indentation.

# Summary

- Arithmetic (`%`, integer division), comparison, and logical (`&&`/`||`, short-circuit) operators
  drive decisions.
- Branch with **`if`/`else`**, the **ternary** `?:`, a **`switch` statement**, or a value-returning
  **`switch` expression**.
- Loop with **`for`**, **`foreach`**, **`while`**, **`do-while`**; steer with **`break`** and **`continue`**.
- Conditions must be **`bool`**; watch integer division and off-by-one errors.

# Flash Cards

Q: What is the result of `7 / 2` and `7 % 2` in C#, and why?
A: `7 / 2` is 3 (integer division discards the remainder) and `7 % 2` is 1 (modulo gives the remainder). Cast to double for 3.5.

Q: What does it mean that `&&` and `||` "short-circuit"?
A: They stop evaluating as soon as the outcome is known — `&&` stops at the first false, `||` at the first true — so the right side may not run.

Q: When would you use a switch expression instead of a switch statement?
A: When each case just produces a value (with `=>` arms). Use a switch statement when the cases perform actions/side effects.

Q: Which loop guarantees its body runs at least once?
A: `do-while`, because it checks the condition after executing the body.

Q: What's the difference between break and continue?
A: `break` exits the loop entirely; `continue` skips the rest of the current iteration and moves to the next one.

Q: Why must an `if` condition be a bool in C#?
A: C# doesn't treat numbers or objects as truthy/falsy; conditions must be an explicit boolean expression, which prevents a class of bugs.

# Exercises

### Easy
Write a program that reads an integer and prints whether it is positive, negative, or zero using
`if`/`else if`/`else`.

### Medium
Print the numbers 1–20, but replace multiples of 4 with "Four!" using a `for` loop and a `switch`
expression (or `if`). Then rewrite the branch as a ternary where it makes sense.

### Challenging
Write a small guessing loop: pick a secret number, then use a `while` loop with `int.TryParse` to keep
reading guesses until the user is correct, printing "higher"/"lower" hints. Use `break` to exit on a
correct guess.

# Further Reading

- .NET — *C# operators and expressions*: <https://learn.microsoft.com/dotnet/csharp/language-reference/operators/>
- .NET — *Selection statements (`if`, `switch`)*: <https://learn.microsoft.com/dotnet/csharp/language-reference/statements/selection-statements>
- .NET — *Iteration statements (`for`, `foreach`, `while`, `do`)*: <https://learn.microsoft.com/dotnet/csharp/language-reference/statements/iteration-statements>
- .NET — *The `switch` expression*: <https://learn.microsoft.com/dotnet/csharp/language-reference/operators/switch-expression>
- .NET — *Jump statements (`break`, `continue`)*: <https://learn.microsoft.com/dotnet/csharp/language-reference/statements/jump-statements>
