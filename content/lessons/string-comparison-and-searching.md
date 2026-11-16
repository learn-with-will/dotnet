---
slug: string-comparison-and-searching
title: "String Comparison and Text Searching"
topic: methods-and-strings
kind: api
summary: "Compare strings using explicit StringComparison rules, and search text with Contains, StartsWith, and IndexOf."
tags:
  - strings
  - comparison
  - searching
  - culture
related:
  - string-immutability
  - string-interpolation-and-literals
  - stringbuilder-for-loops
---

> **In one line:** Compare and search strings with explicit StringComparison rules to prevent culture-sensitive bugs.

## The idea

Comparing and searching strings requires care because text rules vary across spoken languages and machine environments. In C#, comparing strings with `==` uses ordinal (binary) equality. However, methods like `IndexOf` or `StartsWith` can inadvertently default to culture-sensitive rules depending on the system locale.

To write reliable, bug-free software, always specify an explicit **`StringComparison`** enumeration:
- **`StringComparison.Ordinal`**: Compares raw binary character byte values. The fastest comparison, mandatory for file paths, JSON keys, HTTP headers, and programming identifiers.
- **`StringComparison.OrdinalIgnoreCase`**: Fast, case-insensitive binary comparison. The standard choice for insensitive IDs, URLs, and dictionary lookups.
- **`StringComparison.CurrentCulture`** / **`InvariantCulture`**: Compares strings using linguistic rules for human-facing sorted UI lists.

| StringComparison Option | Behavior | Best Use Case |
|---|---|---|
| `Ordinal` | Exact binary match | File paths, internal identifiers, protocol keys |
| `OrdinalIgnoreCase` | Binary match ignoring case | Email matching, usernames, query parameters |
| `CurrentCultureIgnoreCase` | Linguistic culture match | Sorting user-facing lists in localized applications |

> **Watch out:** Avoid comparing strings by calling `a.ToLower() == b.ToLower()`. This allocates two new strings on the heap just to discard them. Always use `string.Equals(a, b, StringComparison.OrdinalIgnoreCase)`.

## See it

Compare case-insensitive string matching and text search methods:

```csharp
string emailInput = "User@Example.COM";
string registeredEmail = "user@example.com";

// Bad: allocates two temporary strings on the heap
bool badMatch = emailInput.ToLower() == registeredEmail.ToLower();

// Good: zero allocation, culture-safe comparison
bool goodMatch = string.Equals(emailInput, registeredEmail, StringComparison.OrdinalIgnoreCase);

// Case-insensitive substring searching
string filename = "report_2026.PDF";
bool isPdf = filename.EndsWith(".pdf", StringComparison.OrdinalIgnoreCase);
Console.WriteLine($"Matches: {goodMatch}, Is PDF: {isPdf}");
```

Explicit comparison eliminates unnecessary heap allocations and protects against cultural linguistic oddities.

## Go deeper

A famous example of culture bugs is the "Turkish I" problem. In Turkish, the uppercase version of lowercase `i` is `Ä°` (with a dot), and the lowercase of `I` is `Ä±` (without a dot). Calling `"file".ToUpper()` in a Turkish locale yields `"FÄ°LE"`, which fails an ordinary comparison with `"FILE"`. Using `StringComparison.Ordinal` or `OrdinalIgnoreCase` guarantees consistent behavior on every computer on Earth.

Efficient method invocation and text management are central to developing high-performance .NET applications. Memory management in text processing requires constant attention to allocation patterns and character encodings. By combining immutable strings for thread-safe read operations with specialized allocation-free buffers for high-frequency modifications, developers prevent garbage collection pressure while maintaining expressive and readable codebase structures.

## Watch out

- Never use .ToLower() or .ToUpper() solely for comparisons; it allocates unnecessary heap strings.
- Always supply StringComparison.Ordinal or OrdinalIgnoreCase when checking paths, keys, or filenames.

## Remember

- Always pass an explicit StringComparison argument when comparing or searching text.
- Use StringComparison.OrdinalIgnoreCase for fast, allocation-free, case-insensitive checks.
- Avoid cultural comparison pitfalls by never using culture-sensitive checks for machine identifiers.
