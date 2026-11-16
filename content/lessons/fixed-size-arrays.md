---
slug: fixed-size-arrays
title: "Fixed-Size Arrays"
topic: collections-and-classes
kind: concept
summary: "Store fixed-length sequences of elements in continuous memory using zero-indexed arrays."
tags:
  - arrays
  - collections
  - indexing
  - memory
related:
  - generic-list
  - dictionaries-and-hashsets
  - collection-expressions
---

> **In one line:** Arrays in C# are fixed-size, zero-indexed contiguous memory sequences allocated on the managed heap.

## The idea

An **array** is the most fundamental collection type in C#. It stores a fixed-length sequence of elements of the same type in contiguous memory. Arrays in C# are zero-indexed: the first item is located at index `0`, and the final item is at `array.Length - 1`.

Arrays in C# are reference types that live on the managed heap. Once an array is instantiated, its length is strictly immutable. If you need to add, insert, or remove elements dynamically, you should use `List<T>` instead.

| Operation | Syntax | Performance | Notes |
|---|---|---|---|
| **Declaration** | `int[] numbers = new int[5];` | O(1) | Elements default to zero |
| **Index Access** | `int val = numbers[0];` | O(1) | Extremely fast CPU memory read |
| **Length Check** | `int count = numbers.Length;` | O(1) | Stored in array header |
| **Resize** | `Array.Resize(ref numbers, 10);` | O(N) | Allocates new array and copies items |

> **Note:** Accessing an index outside `0` to `Length - 1` immediately throws an `IndexOutOfRangeException`.

## See it

Declare, initialize, and traverse a fixed-size array:

```csharp
// Declare and initialize an array of strings
string[] fruits = ["Apple", "Banana", "Cherry"];

// Read and mutate elements by index
fruits[1] = "Blueberry";

// Read length and iterate
for (int i = 0; i < fruits.Length; i++)
{
    Console.WriteLine($"Fruit {i}: {fruits[i]}");
}
```

Indexing is checked by the runtime to guarantee memory boundary safety.

## Go deeper

C# 8 introduced index and range syntax. You can use the hat operator (`^`) to index from the end: `fruits[^1]` accesses the last element (equivalent to `fruits[fruits.Length - 1]`). The range operator (`..`) extracts slices: `fruits[0..2]` produces a sub-array containing the first two elements. For zero-allocation slicing, use `Span<T>` or `ReadOnlySpan<T>`.

Designing clean domain models relies on choosing the optimal collection structures and encapsulating business rules within cohesive class boundaries. By leveraging generic collections tailored for specific access patterns alongside immutable initialization features, systems ensure data integrity across multi-threaded operations and maintain long-term architectural maintainability.

Designing clean domain models relies on choosing the optimal collection structures and encapsulating business rules within cohesive class boundaries. By leveraging generic collections tailored for specific access patterns alongside immutable initialization features, systems ensure data integrity across multi-threaded operations and maintain long-term architectural maintainability.

## Watch out

- Array lengths cannot be changed after instantiation; use List<T> for dynamically growing collections.
- Remember that array indexing starts at 0, not 1; accessing array[array.Length] throws IndexOutOfRangeException.

## Remember

- Arrays store fixed-length sequences of items in contiguous memory.
- Arrays are zero-indexed reference types with O(1) random access.
- Modern C# supports index from end (^) and range slicing (..).
