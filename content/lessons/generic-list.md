---
slug: generic-list
title: "Dynamic Collections with List<T>"
topic: collections-and-classes
kind: api
summary: "Manage dynamically resizable sequences with the type-safe generic List<T> collection."
tags:
  - list
  - generics
  - collections
  - dynamic-sizing
related:
  - fixed-size-arrays
  - dictionaries-and-hashsets
  - collection-expressions
---

> **In one line:** List<T> is a dynamically resizable, type-safe generic collection backed by an internal array.

## The idea

While fixed-size arrays work well for known, static quantities of items, real-world software usually handles datasets of unknown or fluctuating size. The **`List<T>`** class in the `System.Collections.Generic` namespace is the workhorse collection of .NET.

A `List<T>` is backed internally by a plain array. When you add items that exceed the current capacity, the list automatically allocates a new internal array with double the capacity and copies existing items over. This provides amortized `O(1)` addition time and instant `O(1)` indexed lookups.

| Method | Purpose | Time Complexity |
|---|---|---|
| `Add(item)` | Appends element to the end of the list | Amortized O(1) |
| `Insert(index, item)` | Inserts element at specific index | O(N) (shifts subsequent elements) |
| `Remove(item)` | Finds and removes the first matching item | O(N) (linear scan and shift) |
| `Contains(item)` | Checks if element exists in the list | O(N) |
| `Count` | Current number of elements in the list | O(1) |

> **Tip:** If you know in advance that your list will hold approximately 500 items, instantiate it with capacity: `new List<Customer>(500)`. This avoids multiple internal array reallocation and copy cycles as items are added.

## See it

Work with a generic list in C#:

```csharp
using System.Collections.Generic;

// Initialize a list using collection expressions
List<string> tasks = ["Setup project", "Write unit tests"];

// Dynamically add new items
tasks.Add("Deploy service");

// Remove an item
tasks.Remove("Setup project");

// Inspect count and iterate
Console.WriteLine($"Remaining tasks: {tasks.Count}");
foreach (string task in tasks)
{
    Console.WriteLine($"- {task}");
}
```

The list expands automatically as new tasks are appended.

## Go deeper

Be careful when exposing lists from class properties. Exposing a raw `List<T>` allows external code to mutate your internal state without your class knowing. Best practice is to store a private `List<T>` inside the class, but expose it publicly as `IReadOnlyList<T>` or `IEnumerable<T>` using `.AsReadOnly()`, preserving encapsulation.

## Watch out

- Do not modify (add or remove items from) a List<T> while iterating over it in a foreach loop; this throws an InvalidOperationException.
- Insert and Remove operations at the start or middle of large lists are slow (O(N)) because all following elements must be shifted.

## Remember

- List<T> provides dynamically resizable sequences backed by an internal array.
- Adding to a list is amortized O(1), and index access is instant O(1).
- Specify an initial capacity when known to avoid redundant memory allocations.
