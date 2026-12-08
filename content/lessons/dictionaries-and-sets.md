---
slug: dictionaries-and-sets
title: "Dictionaries, HashSets and collection expressions"
topic: collections
kind: task
summary: "Look up values by key with Dictionary<TKey, TValue>, track unique items with HashSet<T>, and combine collections with spread expressions."
goal: "Pick the right C# collection type, read dictionary keys safely with TryGetValue, and merge sequences using collection expressions."
requires: [arrays-and-lists]
aliases: [dictionaries-and-hashsets, collection-expressions]
api: ["Dictionary<K>", "HashSet<T>", "spread (..)"]
tags: [dictionary, hashset, collections, collection-expressions]
related: [arrays-and-lists, project-menu-tracker]
---
## Why you need it

> **Key idea:** Use **`Dictionary<TKey, TValue>`** for fast key-to-value lookups and **`HashSet<T>`** when duplicates should vanish automatically.

Searching a long `List<string>` to look up a drink's price scans item by item. Corner Café needs instant price lookups by drink name and an allergen list without duplicates.

## Choosing a collection

```tree
What do you need to store?
  Just values in order
    Fixed count -> Array string[] @blue
    Growing or shrinking -> List<string> @green
  Unique values with fast membership check -> HashSet<string> @amber
  Key-to-value pairs (drink -> price) -> Dictionary<string, decimal> @primary
```

## Key-value lookups with `Dictionary<TKey, TValue>`

> **Dictionary:** a collection of unique keys mapped to values for fast lookup by key.

Use `TryGetValue` instead of `prices[key]` when a key might be missing. Indexing a missing key with `[]` throws `KeyNotFoundException`.

```csharp
// Program.cs
Dictionary<string, decimal> prices = new()
{
    ["Espresso"] = 3.00m,
    ["Oat Latte"] = 4.75m,
    ["Mocha"] = 5.25m
};

if (prices.TryGetValue("Oat Latte", out decimal cost))
{
    Console.WriteLine($"Oat Latte: ${cost:F2}");
}
Console.WriteLine($"Matcha found? {prices.TryGetValue("Matcha", out _)}");
```

**Result:**

```text
Oat Latte: $4.75
Matcha found? False
```

## Unique items with `HashSet<T>` and collection expressions

> **`HashSet<T>`:** an unordered collection that stores each distinct value at most once.

> **Collection expression:** C# 12 syntax (`[a, b, ..rest]`) that builds arrays, lists, or spans with a single `[...]` literal.

Use the spread element `..` inside `[...]` to combine existing sequences cleanly:

```csharp
// Program.cs
HashSet<string> allergens = ["dairy", "soy", "dairy"];
Console.WriteLine($"Unique allergens ({allergens.Count}): {string.Join(", ", allergens)}");

string[] morning = ["Espresso", "Latte"];
string[] afternoon = ["Mocha", "Tea"];
string[] fullDay = [..morning, ..afternoon, "Water"];
Console.WriteLine($"Full day ({fullDay.Length}): {string.Join(", ", fullDay)}");
```

**Result:**

```text
Unique allergens (2): dairy, soy
Full day (5): Espresso, Latte, Mocha, Tea, Water
```

> **You might think:** Adding `"dairy"` a second time to a `HashSet<string>` throws an error.
>
> **Actually:** `HashSet<T>.Add` simply ignores duplicates and returns `false`.

## Try it

**Step 1.** Create `MenuLookup.cs` and run `dotnet run MenuLookup.cs`:

```csharp
// MenuLookup.cs
var prices = new Dictionary<string, decimal>(StringComparer.OrdinalIgnoreCase)
{
    ["Espresso"] = 3.00m,
    ["Latte"] = 4.50m
};

string[] queries = ["espresso", "chai"];
foreach (string name in queries)
{
    string msg = prices.TryGetValue(name, out decimal p) ? $"${p:F2}" : "not on menu";
    Console.WriteLine($"{name}: {msg}");
}
```

**Result:**

```text
espresso: $3.00
chai: not on menu
```

**Step 2.** Pass `StringComparer.OrdinalIgnoreCase` when constructing a string-keyed `Dictionary` or `HashSet` whenever casing from user input varies.

## Common mistakes

- **Indexing a missing key with `prices["Matcha"]`.** That throws `KeyNotFoundException: The given key 'Matcha' was not present in the dictionary.` Guard lookups with `TryGetValue`.
- **Adding a duplicate key with `prices.Add(...)`.** `.Add` throws `ArgumentException` on an existing key. Use `prices[key] = value;` to insert or overwrite.
- **Expecting a `HashSet<T>` to stay sorted.** `HashSet<T>` optimizes membership checks (`Contains`), not insertion order or sorting.

## Recap

- `Dictionary<TKey, TValue>` maps unique keys to values; prefer `TryGetValue` for safe reads.
- Pass `StringComparer.OrdinalIgnoreCase` when dictionary or set keys come from user text.
- `HashSet<T>` keeps unique elements automatically and offers fast `.Contains()` checks.
- C# 12 collection expressions (`[a, ..other, b]`) construct and merge sequences cleanly.

**You now have all core collections.** Next, lesson 5.3 combines dictionaries, lists, and loops to build a café menu and stock tracker.
