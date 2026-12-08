---
slug: span-and-memory
title: "Span, Memory and low-allocation C#"
topic: performance-and-diagnostics
kind: concept
summary: "Slice strings and arrays without heap allocations using Span<T> and ReadOnlySpan<T>, leverage C# 14 implicit span conversions, and use Memory<T> across await."
goal: "Parse and slice contiguous data without extra allocations using ReadOnlySpan<T> and C# 14 implicit conversions, and know when to switch to Memory<T>."
requires: [efcore-querying-and-tracking]
aliases: []
api: ["Span<T>", "ReadOnlySpan<T>", "Memory<T>"]
tags: [performance, span, memory, csharp14]
related: [debugging-dotnet-apps, strings-and-comparison]
---
## Why you need it

> **Key idea:** **`Span<T>`** and **`ReadOnlySpan<T>`** view slices of strings or arrays in place—eliminating heap allocations on hot parsing paths.

Suppose Corner Café parses 50,000 receipt log lines like `"Oat Latte|4.75|L"`. Calling `.Split('|')` and `.Substring(...)` allocates a new array and multiple `string` objects per line, keeping the garbage collector busy.

## Zero-allocation slicing with `ReadOnlySpan<T>`

> **`Span<T>`:** a stack-only `ref struct` representing a contiguous slice of memory (an array, `string` via `ReadOnlySpan<char>`, or `stackalloc` buffer) with zero heap allocation.

In **C# 14**, `Span<T>` and `ReadOnlySpan<T>` enjoy **first-class implicit conversions** from arrays and `string` (meaning `ReadOnlySpan<char> span = line;` and `FirstCount(counts)` work cleanly without `.AsSpan()` calls, and generic/extension inference picks up spans naturally):

```csharp
// SpanParse.cs
string line = "Oat Latte|4.75|L";
ReadOnlySpan<char> span = line; // zero-allocation view in C# 14
int firstBar = span.IndexOf('|');
int secondBar = span[(firstBar + 1)..].IndexOf('|') + firstBar + 1;

ReadOnlySpan<char> drink = span[..firstBar];
ReadOnlySpan<char> priceSlice = span[(firstBar + 1)..secondBar];
decimal price = decimal.Parse(priceSlice, System.Globalization.CultureInfo.InvariantCulture);
Console.WriteLine($"Parsed zero-alloc: {drink} -> ${price:F2}");

// C# 14 first-class implicit array -> ReadOnlySpan<T> conversion
int[] counts = [2, 5, 1];
Console.WriteLine($"First count via C# 14 span: {FirstCount(counts)}");

static int FirstCount(ReadOnlySpan<int> items) => items.Length > 0 ? items[0] : 0;
```

**Result:**

```text
Parsed zero-alloc: Oat Latte -> $4.75
First count via C# 14 span: 2
```

## Choosing `Span<T>` versus `Memory<T>`

| Type | Kind | Allowed across `await` / in class fields? | Use case |
|---|---|---|---|
| `Span<T>` / `ReadOnlySpan<T>` | `ref struct` | **No** (stack-only synchronous scopes) | Synchronous parsing, formatting, math |
| `Memory<T>` / `ReadOnlyMemory<T>` | Regular `struct` | **Yes** | Async I/O (`Stream.ReadAsync`), class fields |

> **You might think:** You can store a `Span<byte>` inside a class field or use it before and after an `await`.
>
> **Actually:** Because `Span<T>` is a `ref struct`, keeping it alive across an `await` boundary fails with `error CS4007: Instance of type 'System.Span<int>' cannot be preserved across 'await' or 'yield' boundary.` Use `Memory<T>` across `await`, then call `.Span` inside each synchronous step.

## Common mistakes

- **Using `Span<T>` across an `await` or inside an `async` method's state machine.** Switch the parameter or field to `Memory<T>` / `ReadOnlyMemory<T>`.
- **Boxing a `Span<T>` into `object` or capturing it in a lambda.** `ref struct` types cannot live on the heap; extract needed values into local primitives first.
- **Reaching for `Span<T>` before profiling.** Keep readable `string` code for normal business logic and introduce `Span<T>` where allocation profiling shows hot loops.

## Recap

- `Span<T>` (mutable) and `ReadOnlySpan<T>` (read-only) slice contiguous memory without heap allocations.
- `decimal.Parse` and `int.TryParse` accept `ReadOnlySpan<char>` directly, skipping `.Substring()` allocations.
- C# 14 supports first-class implicit conversions from arrays and strings to spans (`ReadOnlySpan<int>`).
- Use `Memory<T>` / `ReadOnlyMemory<T>` whenever slices must cross `await` or live in class fields.

**You now know how `Span<T>` and `Memory<T>` reduce allocations.** Next, lesson 19.2 gives you a systematic playbook for reading .NET stack traces and diagnosing production bugs.
