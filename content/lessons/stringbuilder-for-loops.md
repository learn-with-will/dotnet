---
slug: stringbuilder-for-loops
title: "StringBuilder for High-Frequency Edits"
topic: methods-and-strings
kind: pattern
summary: "Avoid massive memory allocations by assembling dynamic strings inside loops using StringBuilder."
tags:
  - stringbuilder
  - performance
  - memory
  - loops
related:
  - string-immutability
  - string-interpolation-and-literals
  - string-comparison-and-searching
---

> **In one line:** Use StringBuilder to assemble strings in loops, preventing quadratic memory allocations caused by string immutability.

## The idea

Because C# strings are immutable, concatenating a string with `+=` creates a brand new string copy every time. If you concatenate text inside a loop that runs 10,000 times, the runtime allocates 10,000 separate string objects on the heap, copying progressively larger character buffers on every single iteration. This causes quadratic `O(N^2)` memory allocation and triggers aggressive Garbage Collector pauses.

To assemble strings efficiently in loops, the Base Class Library provides the **`StringBuilder`** class in the `System.Text` namespace. A `StringBuilder` manages a mutable internal buffer of characters. Appending text modifies the buffer in place without allocating new string objects until you explicitly call `ToString()`.

| Approach | 10,000 Loop Iterations | Memory Allocations | Speed |
|---|---|---|---|
| `string += text` | Creates 10,000 string instances | Many megabytes copied repeatedly | Extremely slow (seconds) |
| `StringBuilder.Append()` | Modifies internal buffer in place | A few buffer resizes | Sub-millisecond |

> **Tip:** If you can estimate the approximate size of your final text, pass an initial capacity to the constructor: `new StringBuilder(1024)`. This prevents internal buffer re-allocations as the text grows.

## See it

Observe the standard pattern for building CSV data with `StringBuilder`:

```csharp
using System.Text;

var builder = new StringBuilder(capacity: 1024);
builder.AppendLine("Id,Product,Price");

for (int i = 1; i <= 5; i++)
{
    // Appends in place without allocating intermediate string objects
    builder.Append(i)
           .Append(",Item-")
           .Append(i)
           .Append(',')
           .AppendLine((i * 10.5m).ToString());
}

string finalCsv = builder.ToString();
Console.WriteLine(finalCsv);
```

The `Append` method returns the `StringBuilder` instance, enabling method chaining.

## Go deeper

Under the hood, modern `StringBuilder` implementations use a linked list of character chunks. When the current buffer chunk fills up, it allocates a new chunk and links it rather than constantly reallocating one giant contiguous block. When `ToString()` is called, it allocates the single final string and copies the chunks into it once. For small strings outside of loops (e.g. 2 or 3 segments), regular interpolation `$"{a}{b}"` is faster because the compiler optimizes it into `string.Concat`.

## Watch out

- Do not use StringBuilder for simple 2 or 3 string concatenations; string interpolation is cleaner and faster for small fixed joins.
- Remember to call .ToString() on the StringBuilder when assembly is complete to obtain the immutable string.

## Remember

- Repeated string concatenation in loops triggers severe quadratic memory allocations.
- StringBuilder modifies an internal character buffer in place without intermediate allocations.
- Use StringBuilder for loops, CSV builders, or assembling large dynamic documents.
