---
id: lesson-07
slug: arrays-and-collections
title: "Arrays and Collections"
level: beginner
order: 7
duration: 22
tags:
  - arrays
  - list
  - dictionary
  - hashset
  - collections
summary: "Storing many values: fixed-size arrays, the growable List<T>, key-value lookups with Dictionary<TKey,TValue>, uniqueness with HashSet<T>, how to iterate them, collection expressions, and how to pick the right collection for the job."
---

# Learning Objectives

By the end of this lesson you will be able to:

- Create and index **arrays**, and know their fixed-size limitation.
- Use **`List<T>`** for a growable, ordered sequence.
- Look values up by key with **`Dictionary<TKey, TValue>`** (safely, with `TryGetValue`).
- Store unique items with **`HashSet<T>`**.
- Choose the right collection for a task and iterate it cleanly.

# Why It Matters

Real programs rarely deal with single values — they handle *lists* of orders, *maps* of settings,
*sets* of tags. The .NET collections in `System.Collections.Generic` are among the most-used types in
the whole platform. Picking the right one makes your code simpler and faster.

# Concept Explanation

### Arrays — fixed size

An **array** holds a fixed number of items of one type, indexed from **0**:

```csharp
int[] scores = new int[3];      // three zeros
scores[0] = 90;
int[] primes = { 2, 3, 5, 7 };  // initialized inline
Console.WriteLine(primes.Length); // 4
Console.WriteLine(primes[1]);     // 3
```

Arrays are fast and simple, but their **length is fixed** at creation. When you need to grow or shrink,
use a `List<T>`.

### `List<T>` — a growable sequence

`List<T>` is the everyday collection: an ordered list you can add to and remove from. The `<T>` is the
element type (a **generic** — a later lesson):

```csharp
var names = new List<string> { "Ada", "Alan" };
names.Add("Grace");
names.Remove("Alan");
Console.WriteLine(names.Count);   // 2
Console.WriteLine(names[0]);      // "Ada"
foreach (string n in names)
    Console.WriteLine(n);
```

Key members: `Add`, `Remove`, `RemoveAt`, `Count`, `Contains`, indexing `list[i]`, and `Insert`.

### `Dictionary<TKey, TValue>` — lookup by key

A **dictionary** maps **keys** to **values** for fast lookup:

```csharp
var ages = new Dictionary<string, int>
{
    ["Ada"] = 36,
    ["Alan"] = 41,
};
ages["Grace"] = 45;               // add or update

// Safe lookup — no exception if missing:
if (ages.TryGetValue("Ada", out int age))
    Console.WriteLine(age);       // 36
```

Reading a **missing** key with the indexer (`ages["nobody"]`) **throws** `KeyNotFoundException`. Use
`TryGetValue` or `ContainsKey` to look up safely. Keys are unique.

### `HashSet<T>` — unique items

A **set** stores each value at most once and answers "is this present?" quickly:

```csharp
var tags = new HashSet<string> { "c#", "dotnet" };
tags.Add("c#");        // ignored — already present
Console.WriteLine(tags.Count);        // 2
Console.WriteLine(tags.Contains("dotnet")); // true
```

Sets also do set algebra: `UnionWith`, `IntersectWith`, `ExceptWith`.

### Iterating

`foreach` visits every element; use a `for` loop when you need the index:

```csharp
foreach (var pair in ages)
    Console.WriteLine($"{pair.Key} is {pair.Value}");
```

### Collection expressions

Since **C# 12**, you can create arrays, lists, and spans with a concise `[ ... ]` syntax:

```csharp
int[] nums = [1, 2, 3];
List<string> words = ["a", "b", "c"];
```

# Key Terminology

- **Array** — fixed-size, indexed sequence of one type (`T[]`).
- **`List<T>`** — a growable, ordered collection.
- **`Dictionary<TKey, TValue>`** — maps unique keys to values for fast lookup.
- **`HashSet<T>`** — a collection of unique values with fast membership tests.
- **Index** — a zero-based position (`arr[0]` is the first item).
- **`Count`** vs **`Length`** — `Count` for lists/dictionaries; `Length` for arrays and strings.
- **`TryGetValue`** — safe dictionary lookup returning success + the value via `out`.
- **Collection expression** — `[a, b, c]` literal syntax (C# 12).

# Options and Trade-offs

| Need | Use | Why |
| ---- | --- | --- |
| Fixed number of items, max speed | **array** `T[]` | Simplest, lowest overhead; size can't change |
| Grow/shrink an ordered list | **`List<T>`** | Add/Remove/index; the default choice |
| Look up by a key | **`Dictionary<TKey,TValue>`** | Near-O(1) lookup by key; keys unique |
| Track uniqueness / membership | **`HashSet<T>`** | Fast `Contains`; automatic de-duplication |

# Worked Example

Count how many times each word appears in a sentence — the canonical dictionary use:

```csharp
string text = "the cat sat on the mat the end";
var counts = new Dictionary<string, int>();

foreach (string word in text.Split(' '))
{
    counts.TryGetValue(word, out int current);  // current = 0 if missing
    counts[word] = current + 1;
}

foreach (var pair in counts)
    Console.WriteLine($"{pair.Key}: {pair.Value}");
// the: 3, cat: 1, sat: 1, on: 1, mat: 1, end: 1
```

`TryGetValue` gives `0` for a new word (no exception), and the indexer adds or updates the count.

# Real World Analogy

- An **array** is an **egg carton**: a fixed number of numbered slots.
- A **`List<T>`** is a **shopping list** on a notepad: add and cross off freely.
- A **`Dictionary`** is a **phone book**: look up a number (value) by a name (key).
- A **`HashSet`** is a **guest list**: each name appears once, and you can quickly check if someone's on it.

# Examples

## Example 1 — Basic: total a list

`foreach (int n in numbers) total += n;` sums a `List<int>`. Simple, index-free iteration.

**Why this works:** `foreach` visits each element in order without index bookkeeping.

## Example 2 — Real-world: a lookup table

A `Dictionary<string, decimal>` mapping product codes to prices lets checkout find a price instantly by
code, instead of scanning a list.

**Why this works:** dictionaries are built for fast key lookups; a list would require a linear search.

## Example 3 — Pitfall: modifying a collection while iterating it

Removing items from a `List<T>` inside a `foreach` over the same list throws
`InvalidOperationException` ("collection was modified").

**Why this bites:** the enumerator detects the change. Iterate a copy, use a `for` loop going backward,
or collect items to remove first.

# Common Mistakes

- **Indexing out of range.** Valid indexes are `0`..`Count-1`; going past throws `IndexOutOfRangeException`.
- **Reading a missing dictionary key with the indexer.** It throws — use `TryGetValue`/`ContainsKey`.
- **Trying to resize an array.** Arrays are fixed size; use `List<T>` when it must grow.
- **Modifying a collection during `foreach`.** Restructure to avoid it (copy, reverse `for`, or filter).

# Best Practices

- Default to **`List<T>`** for sequences and **`Dictionary<,>`** for lookups.
- Use **`HashSet<T>`** when you only care about presence/uniqueness.
- Prefer **`TryGetValue`** over "contains then index" (one lookup instead of two).
- Give collection variables **plural** names (`orders`, `pricesByCode`) for readable loops.

# Summary

- **Arrays** are fixed-size, indexed sequences; **`List<T>`** grows and shrinks.
- **`Dictionary<TKey,TValue>`** maps unique keys to values; look up safely with **`TryGetValue`**.
- **`HashSet<T>`** stores unique values with fast membership tests.
- Iterate with **`foreach`** (or `for` when you need the index); create them with **collection
  expressions** `[...]` (C# 12).
- Don't modify a collection while iterating it, and mind index bounds.

# Flash Cards

Q: What's the key difference between an array and a List<T>?
A: An array has a fixed size set at creation; a List<T> can grow and shrink (Add/Remove). Use List<T> when the count changes.

Q: What happens if you read a missing key with the dictionary indexer, and how do you avoid it?
A: It throws KeyNotFoundException. Use TryGetValue or ContainsKey to look up safely without throwing.

Q: What does HashSet<T> guarantee about its elements?
A: Each value is stored at most once (duplicates are ignored), and membership checks (Contains) are fast.

Q: Which property gives the number of items in a List<T> versus an array?
A: `Count` for List<T> (and dictionaries); `Length` for arrays (and strings).

Q: Why can you get an "InvalidOperationException: collection was modified" during a foreach?
A: You changed the collection (e.g., removed an item) while iterating it. Iterate a copy, use a reverse for loop, or collect removals first.

Q: How do collection expressions (C# 12) let you create a list?
A: With square-bracket syntax, e.g. `List<int> nums = [1, 2, 3];` (also works for arrays and spans).

# Exercises

### Easy
Create a `List<string>` of three hobbies, add a fourth, remove one, and print the remaining hobbies and
the `Count`.

### Medium
Build a `Dictionary<string, int>` of product → quantity. Add several, update one by re-assigning, then
use `TryGetValue` to print a quantity (or "not found") for a code the user types.

### Challenging
Given a list of words with duplicates, produce (1) the count of unique words using a `HashSet<string>`,
and (2) a frequency dictionary of word → count. Print both, and explain which collection suited which task.

# Further Reading

- .NET — *Collections and data structures*: <https://learn.microsoft.com/dotnet/standard/collections/>
- .NET — *Arrays*: <https://learn.microsoft.com/dotnet/csharp/programming-guide/arrays/>
- .NET — *`List<T>`*: <https://learn.microsoft.com/dotnet/api/system.collections.generic.list-1>
- .NET — *`Dictionary<TKey,TValue>`*: <https://learn.microsoft.com/dotnet/api/system.collections.generic.dictionary-2>
- .NET — *Collection expressions*: <https://learn.microsoft.com/dotnet/csharp/language-reference/operators/collection-expressions>
