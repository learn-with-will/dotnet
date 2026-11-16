---
slug: dictionaries-and-hashsets
title: "Fast Lookups with Dictionary and HashSet"
topic: collections-and-classes
kind: api
summary: "Perform constant-time lookups using key-value Dictionaries and unique value HashSets."
tags:
  - dictionary
  - hashset
  - key-value
  - performance
related:
  - fixed-size-arrays
  - generic-list
  - collection-expressions
---

> **In one line:** Dictionary<TKey, TValue> and HashSet<T> provide O(1) hash-based lookups, insertions, and uniqueness enforcement.

## The idea

Searching for an item inside a large `List<T>` requires a linear scan: if the list holds 100,000 items, checking `Contains()` can inspect up to 100,000 elements (an `O(N)` operation).

To achieve instantaneous lookups regardless of collection size, .NET provides hash-based collections:
- **`Dictionary<TKey, TValue>`**: Stores key-value mappings. Keys must be unique. Finding or updating a value by key takes constant **`O(1)`** time.
- **`HashSet<T>`**: Stores an unordered set of unique elements. Automatically ignores duplicate additions and provides **`O(1)`** set operations (unions, intersections, membership tests).

| Collection | Underlying Structure | Primary Use Case | Lookup Speed |
|---|---|---|---|
| `List<T>` | Continuous array | Ordered items, index access | O(N) by value |
| `Dictionary<K, V>` | Hash table with buckets | Key-to-value lookups (e.g. ID to User) | O(1) by key |
| `HashSet<T>` | Hash table (keys only) | Uniqueness deduplication, fast `Contains` | O(1) by value |

> **Watch out:** Reading a non-existent key using the dictionary indexer `dict["missing"]` throws a `KeyNotFoundException`. Always check with `ContainsKey()` or use the safe `TryGetValue()` method.

## See it

Perform key lookups with Dictionary and ensure uniqueness with HashSet:

```csharp
using System.Collections.Generic;

// Fast key-value lookups
var userRoles = new Dictionary<string, string>
{
    ["alice"] = "Administrator",
    ["bob"] = "Editor"
};

// Safe retrieval without exceptions
if (userRoles.TryGetValue("alice", out string? role))
{
    Console.WriteLine($"Alice is: {role}");
}

// Fast uniqueness enforcement with HashSet
var uniqueTags = new HashSet<string> { "dotnet", "csharp" };
bool added = uniqueTags.Add("dotnet"); // Returns false! Already present
Console.WriteLine($"Tags count: {uniqueTags.Count}"); // Outputs: 2
```

Neither collection permits duplicate keys or elements.

## Go deeper

Hash-based collections rely on two methods defined on `System.Object`: `GetHashCode()` and `Equals()`. When you insert a key, the collection computes its integer hash code to locate an internal bucket. If you use custom classes as dictionary keys, you **must** override both `GetHashCode()` and `Equals()` (or use a C# record) so that two separate object instances with identical property values map to the same bucket.

## Watch out

- Reading a missing key with the dictionary indexer (dict[key]) throws KeyNotFoundException; use TryGetValue instead.
- Never mutate an object that is being used as a key in a Dictionary or HashSet if the mutation changes its hash code.

## Remember

- Dictionary<TKey, TValue> provides instant O(1) key-to-value mapping.
- HashSet<T> guarantees element uniqueness and O(1) membership checks.
- Always use TryGetValue to read dictionary values safely without exceptions.
