---
id: lesson-05
slug: methods
title: "Methods"
level: beginner
order: 5
duration: 20
tags:
  - methods
  - parameters
  - overloading
  - ref-out
  - return
summary: "Packaging behavior into reusable methods: parameters and return values, optional and named arguments, passing by value vs by reference with ref/out/in, params arrays, method overloading, and concise expression-bodied methods and local functions."
---

# Learning Objectives

By the end of this lesson you will be able to:

- Define and call **methods** with parameters and return values.
- Use **optional** and **named** arguments.
- Explain **pass-by-value** vs **pass-by-reference** and use `ref`, `out`, and `in`.
- Accept a variable number of arguments with **`params`**.
- Write **overloaded**, **expression-bodied**, and **local** methods.

# Why It Matters

A **method** is a named, reusable block of code. Methods let you name a piece of behavior, call it
from many places, test it in isolation, and avoid repeating yourself. Every non-trivial program is
built from methods calling other methods.

# Concept Explanation

### Defining and calling a method

A method has a **return type**, a **name**, a **parameter list**, and a **body**:

```csharp
int Add(int a, int b)
{
    return a + b;
}

int sum = Add(3, 4);   // 7
```

The **parameters** (`a`, `b`) are placeholders; the **arguments** (`3`, `4`) are the values you pass.
A method that returns nothing has the return type **`void`**.

### Optional and named arguments

A parameter with a default value is **optional**; callers can omit it. **Named arguments** let you
pass by name, in any order, and make calls self-documenting:

```csharp
void Greet(string name, string greeting = "Hello")
    => Console.WriteLine($"{greeting}, {name}!");

Greet("Ada");                      // Hello, Ada!
Greet("Ada", "Hi");                // Hi, Ada!
Greet(greeting: "Hey", name: "Al");// Hey, Al!
```

### Pass by value vs pass by reference

By default, arguments are passed **by value** — the method gets a **copy**. For a value type, that's
a copy of the data; for a reference type, it's a copy of the **reference** (so the method can still
change the object's contents, but can't make your variable point at a different object).

To let a method change the **caller's variable itself**, use modifiers:

- **`ref`** — pass an existing variable by reference (read and write it).
- **`out`** — like `ref`, but for **returning extra values**; the method must assign it before returning.
- **`in`** — pass by reference **read-only** (an optimization for large structs).

```csharp
void Increment(ref int x) => x++;

int n = 5;
Increment(ref n);   // n is now 6

// `out` is how TryParse returns both success and the value:
if (int.TryParse("42", out int value))
    Console.WriteLine(value);   // 42
```

### `params` — a variable number of arguments

`params` lets callers pass any number of arguments (or an array):

```csharp
int SumAll(params int[] numbers)
{
    int total = 0;
    foreach (int n in numbers) total += n;
    return total;
}

SumAll(1, 2, 3, 4);   // 10
```

### Method overloading

You can define several methods with the **same name** but **different parameters**; the compiler
picks the right one by the arguments you pass:

```csharp
double Area(double radius) => Math.PI * radius * radius;   // circle
double Area(double w, double h) => w * h;                   // rectangle
```

### Expression-bodied methods and local functions

A one-line method can use the concise **`=>` (expression body)** form (seen above). A **local
function** is a method declared **inside** another method, handy for a helper used only there:

```csharp
int Factorial(int n)
{
    return Compute(n);
    int Compute(int x) => x <= 1 ? 1 : x * Compute(x - 1);   // local function
}
```

# Key Terminology

- **Method** — a named, reusable block of code with parameters and a return type.
- **Parameter** vs **argument** — the placeholder in the definition vs the value passed at the call.
- **`void`** — a return type meaning "returns no value".
- **Optional argument** — a parameter with a default value.
- **Named argument** — passing an argument by parameter name.
- **`ref` / `out` / `in`** — pass by reference (read-write / write-out / read-only).
- **`params`** — accept a variable number of arguments.
- **Overloading** — multiple methods with the same name but different parameter lists.
- **Local function** — a method nested inside another method.

# Options and Trade-offs

| Decision | Option A | Option B | How to choose |
| -------- | -------- | -------- | ------------- |
| Extra output | `out` parameter | return a tuple or object | `out` for the classic `TryX` pattern; a return type when there are several related results. |
| Optional behavior | optional parameter | an overload | Optional params for simple defaults; overloads when parameter *types* differ. |
| Helper scope | **local function** | private method | Local function when only one method needs it; private method when several do. |
| One-liner | expression body `=>` | block body `{ }` | Expression body for a single expression; block when you need statements. |

# Worked Example

A tiny calculator using several of these features:

```csharp
double Calculate(double a, double b, string op = "+") => op switch
{
    "+" => a + b,
    "-" => a - b,
    "*" => a * b,
    "/" => b != 0 ? a / b : throw new DivideByZeroException(),
    _   => throw new ArgumentException($"Unknown operator '{op}'"),
};

Console.WriteLine(Calculate(6, 4));          // 10  (default "+")
Console.WriteLine(Calculate(6, 4, "*"));     // 24
Console.WriteLine(Calculate(6, 4, op: "-")); // 2   (named argument)
```

One expression-bodied method, an optional parameter with a default, a named argument at the call site,
and a `switch` expression doing the work.

# Real World Analogy

A method is a **kitchen appliance**: you hand it ingredients (**arguments**) through its slots
(**parameters**) and it hands back a result (**return value**). You don't need to know its internal
wiring to use it — and you can reuse the same appliance for every meal.

# Examples

## Example 1 — Basic: don't repeat yourself

Instead of writing the same tax calculation in three places, put it in `decimal WithTax(decimal
amount)` and call it wherever needed. One place to read, test, and fix.

**Why this works:** a method gives the behavior a name and a single home.

## Example 2 — Real-world: the `TryParse` pattern

`bool TryGetUser(int id, out User user)` returns `true`/`false` and hands back the user via `out`.
Callers get both the success flag and the value in one call — the idiomatic .NET pattern for
"might fail" lookups.

**Why this works:** `out` returns a second value alongside the boolean without exceptions.

## Example 3 — Pitfall: expecting a value-type change to stick

```csharp
void TryFix(int x) => x = 99;   // no ref!
int n = 1;
TryFix(n);   // n is STILL 1
```

**Why this bites:** without `ref`, the method gets a **copy**. Add `ref` (and `ref` at the call site)
to modify the caller's variable.

# Common Mistakes

- **Forgetting to return a value** on every path of a non-`void` method (the compiler flags this).
- **Assuming a method changed your value-type variable** without `ref`/`out`.
- **Ambiguous overloads** the compiler can't choose between — make parameter lists clearly different.
- **Too many parameters.** If a method takes six arguments, consider grouping them into an object.

# Best Practices

- Give methods **verb** names that state what they do (`CalculateTotal`, `TryParse`, `SendEmail`).
- Keep methods **short and single-purpose**; extract helpers (local or private).
- Prefer return values to `ref`/`out` unless you truly need to modify the caller's variable.
- Use optional/named arguments to make call sites readable, not to hide complexity.

# Summary

- A **method** packages reusable behavior with **parameters** and a **return type** (`void` = none).
- Arguments pass **by value** by default; use **`ref`**/**`out`**/**`in`** to work with the caller's
  variable.
- **Optional** and **named** arguments make calls flexible and clear; **`params`** accepts many arguments.
- **Overloading** reuses a name for different parameter lists; **expression-bodied** methods and
  **local functions** keep code concise.

# Flash Cards

Q: What is the difference between a parameter and an argument?
A: A parameter is the placeholder named in the method definition; an argument is the actual value you pass when calling the method.

Q: By default, are C# arguments passed by value or by reference?
A: By value — the method receives a copy. For reference types the copy is of the reference, so the method can mutate the shared object but can't reseat the caller's variable.

Q: What is the `out` parameter used for, and what must the method do?
A: To return an additional value (as in TryParse). The method must assign the out parameter before it returns.

Q: What does the `params` modifier allow?
A: The caller can pass any number of arguments of that type (or an array), which the method receives as an array.

Q: What is method overloading?
A: Defining multiple methods with the same name but different parameter lists; the compiler selects which to call based on the arguments.

Q: What is a local function?
A: A method declared inside another method, useful for a helper that only the enclosing method needs.

# Exercises

### Easy
Write a method `int Max(int a, int b)` that returns the larger of two numbers, and call it a few times.
Then rewrite it as an expression-bodied method.

### Medium
Write `bool TryDivide(int a, int b, out int result)` that returns `false` (and leaves `result` at 0)
when `b` is 0, otherwise sets `result` and returns `true`. Call it and handle both outcomes.

### Challenging
Write an overloaded `Describe` method: one taking a single `string`, one taking `params string[]`.
The first prints the string; the second prints how many items were passed and joins them with commas.
Call both and explain which overload the compiler chose for each call.

# Further Reading

- .NET — *Methods*: <https://learn.microsoft.com/dotnet/csharp/programming-guide/classes-and-structs/methods>
- .NET — *Named and optional arguments*: <https://learn.microsoft.com/dotnet/csharp/programming-guide/classes-and-structs/named-and-optional-arguments>
- .NET — *Parameter modifiers (`ref`, `out`, `in`)*: <https://learn.microsoft.com/dotnet/csharp/language-reference/keywords/method-parameters>
- .NET — *`params` keyword*: <https://learn.microsoft.com/dotnet/csharp/language-reference/keywords/params>
- .NET — *Local functions*: <https://learn.microsoft.com/dotnet/csharp/programming-guide/classes-and-structs/local-functions>
