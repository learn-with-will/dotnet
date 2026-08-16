---
id: lesson-13
slug: generics
title: "Generics"
level: intermediate
order: 13
duration: 22
tags:
  - generics
  - type-parameters
  - constraints
  - type-safety
  - reuse
summary: "Writing type-safe, reusable code with generics: generic classes and methods, type parameters, the problem they solve (no casting, no boxing), and constraints with the where clause to require capabilities of the type argument."
---

# Learning Objectives

By the end of this lesson you will be able to:

- Explain the problem **generics** solve versus using `object`.
- Write **generic classes** and **generic methods** with **type parameters**.
- Apply **constraints** with the `where` clause.
- Describe the benefits: **compile-time type safety**, **no boxing**, and **reuse**.

# Why It Matters

You've already used generics — `List<T>`, `Dictionary<TKey, TValue>`. Generics let you write a class or
method **once** and use it with **any type**, while keeping full type checking. They're how .NET's
collections are both reusable and fast, and you'll write your own soon enough.

# Concept Explanation

### The problem generics solve

Before generics, a reusable container held `object`, which meant casting on the way out and losing
type safety:

```csharp
// Old, non-generic style — avoid:
var list = new System.Collections.ArrayList();
list.Add(42);
int n = (int)list[0];     // must cast; nothing stops list.Add("oops")
```

Two costs: **casts** (error-prone) and **boxing** — wrapping a value type like `int` in an object on
the heap, which is slow.

### Generic classes

A **type parameter** (conventionally `T`) is a placeholder filled in when you use the type:

```csharp
public class Box<T>
{
    public T Value { get; }
    public Box(T value) => Value = value;
}

var intBox = new Box<int>(42);        // T is int
var strBox = new Box<string>("hi");   // T is string
int x = intBox.Value;                 // no cast, fully typed
```

One `Box<T>` definition works for every type, with the compiler enforcing correctness per use.

### Generic methods

A method can be generic even in a non-generic class:

```csharp
static void Swap<T>(ref T a, ref T b)
{
    (a, b) = (b, a);   // tuple swap
}

int p = 1, q = 2;
Swap(ref p, ref q);    // T inferred as int → p=2, q=1
```

The compiler usually **infers** `T` from the arguments, so you rarely specify it explicitly.

### Constraints (`where`)

By default a generic type can do very little to `T` (you can't call `T`'s methods, since it could be
anything). **Constraints** require capabilities so you can use them:

```csharp
// T must implement IComparable<T>, so we can call CompareTo:
static T Max<T>(T a, T b) where T : IComparable<T>
    => a.CompareTo(b) >= 0 ? a : b;

Console.WriteLine(Max(3, 9));        // 9
Console.WriteLine(Max("ab", "az"));  // az
```

Common constraints:

- `where T : class` — must be a reference type.
- `where T : struct` — must be a value type.
- `where T : new()` — must have a public parameterless constructor.
- `where T : SomeBaseOrInterface` — must derive from / implement it.

### Generics in the BCL

`List<T>`, `Dictionary<TKey,TValue>`, `IEnumerable<T>`, `Nullable<T>` (`int?`), and `Task<T>` are all
generic. Understanding generics makes all of these click.

# Key Terminology

- **Generic** — a type or method parameterized by one or more types.
- **Type parameter** — the placeholder (e.g. `T`) filled in at use.
- **Type argument** — the concrete type supplied (e.g. `int` in `Box<int>`).
- **Constraint (`where`)** — a requirement on a type parameter (interface, base, `class`, `struct`, `new()`).
- **Boxing** — wrapping a value type in an object on the heap (avoided by generics).
- **Type inference** — the compiler deducing the type argument from usage.

# Options and Trade-offs

| Decision | Option A | Option B | How to choose |
| -------- | -------- | -------- | ------------- |
| Container of many types | **generic** `Thing<T>` | `object`-based | Always generic — type safety and no boxing; `object` only for truly heterogeneous data. |
| Restrict `T` | add **constraints** | leave unconstrained | Constrain when you need to call members of `T` or require a base/interface. |
| Specify `T` | let it **infer** | write it explicitly | Let inference work; specify only when the compiler can't deduce it. |

# Worked Example

A minimal, reusable, type-safe stack:

```csharp
public class Stack<T>
{
    private readonly List<T> _items = [];

    public void Push(T item) => _items.Add(item);

    public T Pop()
    {
        if (_items.Count == 0) throw new InvalidOperationException("Stack is empty");
        T top = _items[^1];        // ^1 = last item
        _items.RemoveAt(_items.Count - 1);
        return top;
    }

    public int Count => _items.Count;
}

var numbers = new Stack<int>();
numbers.Push(1); numbers.Push(2);
Console.WriteLine(numbers.Pop());  // 2 (typed as int, no cast)

var words = new Stack<string>();
words.Push("a");
Console.WriteLine(words.Pop());    // "a"
```

The same `Stack<T>` works for `int`, `string`, or any type — each fully typed, no casting, no boxing of
value types.

# Real World Analogy

A generic type is a **labeled storage tote**: the tote design (`Box<T>`) is identical, but each one is
labeled for a specific content type — "books only", "cups only". The label (the type argument) means
you never pull out the wrong kind of thing, and you don't have to guess-and-check what's inside.

# Examples

## Example 1 — Basic: one method, many types

`Swap<T>` swaps two variables of any type. Written once, it works for `int`, `string`, or your own
types — with the compiler checking each call.

**Why this works:** the type parameter defers the concrete type to the call site while keeping type safety.

## Example 2 — Real-world: a typed repository

A `Repository<T>` with `Add(T)`, `GetById(int)`, and `All()` gives every entity type the same
data-access surface without copy-pasting a class per type.

**Why this works:** generics factor out the shared shape; each `Repository<Order>` etc. is fully typed.

## Example 3 — Pitfall: needing a member you didn't constrain

Writing `a.CompareTo(b)` inside `Max<T>` without `where T : IComparable<T>` won't compile — the compiler
doesn't know `T` has `CompareTo`.

**Why this bites:** unconstrained `T` could be anything. Add the constraint to unlock the members you need.

# Common Mistakes

- **Falling back to `object`** for containers — you lose type safety and pay boxing costs.
- **Calling `T`'s members without a constraint** — the compiler only allows what the constraint guarantees.
- **Over-specifying type arguments** the compiler could infer.
- **Confusing type parameter with type argument** — `T` is the placeholder; `int` is the argument.

# Best Practices

- Prefer **generic collections/APIs** over `object`-based ones.
- Name type parameters clearly: **`T`** for one, or descriptive names like **`TKey`/`TValue`**.
- Add the **minimal constraints** you need to use `T`'s capabilities.
- Let the compiler **infer** type arguments unless clarity requires spelling them out.

# Summary

- **Generics** parameterize types/methods by type, giving **reuse** with **compile-time type safety**.
- A **type parameter** (`T`) is filled by a **type argument** (`int`) at use; the compiler often **infers** it.
- **Constraints** (`where T : ...`) require capabilities so you can use members of `T`.
- Generics avoid **casting** and **boxing** — the reason `List<T>` is both reusable and fast.

# Flash Cards

Q: What problem do generics solve compared to using `object`?
A: They provide reuse with compile-time type safety and avoid boxing — no casting on retrieval and no accidental wrong-type insertions.

Q: What is the difference between a type parameter and a type argument?
A: A type parameter is the placeholder in the definition (e.g., T in Box<T>); a type argument is the concrete type supplied at use (e.g., int in Box<int>).

Q: What is boxing, and how do generics help?
A: Boxing wraps a value type in a heap object (slow). Generic collections store value types directly (e.g., List<int>), avoiding boxing.

Q: What does a constraint like `where T : IComparable<T>` allow?
A: It guarantees T implements IComparable<T>, so you can call CompareTo on values of type T inside the generic code.

Q: Do you usually have to specify the type argument for a generic method?
A: No — the compiler typically infers it from the arguments (e.g., Swap(ref p, ref q) infers T = int).

Q: Name three common generic constraints.
A: `where T : class` (reference type), `where T : struct` (value type), `where T : new()` (has a parameterless constructor); also base-class/interface constraints.

# Exercises

### Easy
Write a generic method `void PrintAll<T>(IEnumerable<T> items)` that prints each item on its own line.
Call it with a `List<int>` and a `List<string>`.

### Medium
Create a generic `Pair<TFirst, TSecond>` class with two properties and a `ToString` that prints both.
Instantiate a `Pair<string, int>` and print it.

### Challenging
Write a generic `T[] Repeat<T>(T value, int count)` that returns an array with `value` repeated. Then
write `T Max<T>(IEnumerable<T> items) where T : IComparable<T>` and use it on numbers and strings.
Explain why `Max` needs the constraint.

# Further Reading

- .NET — *Generics overview*: <https://learn.microsoft.com/dotnet/csharp/fundamentals/types/generics>
- .NET — *Generic classes and methods*: <https://learn.microsoft.com/dotnet/csharp/programming-guide/generics/>
- .NET — *Constraints on type parameters*: <https://learn.microsoft.com/dotnet/csharp/programming-guide/generics/constraints-on-type-parameters>
- .NET — *Generics in .NET*: <https://learn.microsoft.com/dotnet/standard/generics/>
- .NET — *Boxing and unboxing*: <https://learn.microsoft.com/dotnet/csharp/programming-guide/types/boxing-and-unboxing>
