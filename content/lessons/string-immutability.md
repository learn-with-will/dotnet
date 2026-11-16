---
slug: string-immutability
title: "String Immutability and Memory"
topic: methods-and-strings
kind: concept
summary: "C# strings are immutable reference types where every transformation allocates a new instance."
tags:
  - strings
  - immutability
  - memory
  - allocation
related:
  - string-interpolation-and-literals
  - string-comparison-and-searching
  - stringbuilder-for-loops
---

> **In one line:** C# strings are immutable reference types; every modification creates a brand new string instance in memory.

## The idea

In C#, the `string` type represents a sequence of Unicode UTF-16 characters. While `string` is a reference type that lives on the managed heap, it is designed with **strict immutability**.

Once a string object is created in memory, its characters can never be modified or resized. Any method that appears to alter a stringâ€”such as `ToUpper()`, `Substring()`, `Replace()`, or `Trim()`â€”does not modify the original string. Instead, it creates and returns a **brand new string object** in memory.

| Method Call | Effect on Original String | Return Value |
|---|---|---|
| `s.ToUpper()` | Completely unchanged | New string with uppercase characters |
| `s.Trim()` | Completely unchanged | New string with whitespace removed |
| `s.Replace("a", "b")` | Completely unchanged | New string with replaced characters |
| `s += " extra"` | Completely unchanged | New string assigned back to the variable |

> **Watch out:** A common beginner pitfall is calling `text.ToUpper();` on a line by itself and wondering why `text` remains lowercase. Because strings are immutable, you must capture the returned new string: `text = text.ToUpper();`.

## See it

Observe how string immutability operates in code:

```csharp
string greeting = "hello";

// Pitfall: this call has no effect on greeting!
greeting.ToUpper();
Console.WriteLine(greeting); // Still outputs: "hello"

// Correct: capture the newly allocated string instance
string upperGreeting = greeting.ToUpper();
Console.WriteLine(upperGreeting); // Outputs: "HELLO"
```

The memory buffer holding `"hello"` remained unchanged throughout execution.

## Go deeper

To optimize memory, the CLR implements **string interning**. When assemblies are compiled, literal string constants are pooled in an internal runtime table. If ten different classes reference the string literal `"production"`, the CLR allocates only one string object in memory, and all ten references point to that single instance. You can manually query or add strings to the intern pool using `string.Intern()`.

Efficient method invocation and text management are central to developing high-performance .NET applications. Memory management in text processing requires constant attention to allocation patterns and character encodings. By combining immutable strings for thread-safe read operations with specialized allocation-free buffers for high-frequency modifications, developers prevent garbage collection pressure while maintaining expressive and readable codebase structures.

Efficient method invocation and text management are central to developing high-performance .NET applications. Memory management in text processing requires constant attention to allocation patterns and character encodings. By combining immutable strings for thread-safe read operations with specialized allocation-free buffers for high-frequency modifications, developers prevent garbage collection pressure while maintaining expressive and readable codebase structures.

## Watch out

- Never call string transformation methods without capturing or returning their result; the original string is immutable.
- Avoid repeated string concatenation (+ or +=) inside high-iteration loops, as it creates massive garbage collection pressure.

## Remember

- C# strings are immutable reference types stored in UTF-16 encoding.
- All string methods return a new string instance without mutating the original.
- The CLR interns literal string constants to avoid duplicate memory allocations.
