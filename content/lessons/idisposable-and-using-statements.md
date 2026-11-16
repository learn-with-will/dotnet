---
slug: idisposable-and-using-statements
title: "IDisposable and Using Declarations"
topic: linq-and-exceptions
kind: pattern
summary: "Ensure deterministic release of unmanaged resources such as files and network sockets with using declarations."
tags:
  - idisposable
  - using
  - cleanup
  - deterministic
related:
  - try-catch-and-finally
  - standard-exceptions-and-custom-types
  - garbage-collector-suppression
---

> **In one line:** Types holding external OS handles implement IDisposable; the using statement guarantees deterministic cleanup.

## The idea

While the .NET Garbage Collector manages managed heap memory automatically, it knows nothing about external **unmanaged OS resources**â€”such as operating system file handles, database connections, graphics device contexts, and network sockets.

If you open a file and rely on the GC to close it, the file remains locked on the operating system until the non-deterministic GC happens to collect the object minutes later.

To provide **deterministic cleanup**, .NET establishes the **`IDisposable`** interface:
`public interface IDisposable { void Dispose(); }`

The **`using`** statement guarantees that `Dispose()` is called immediately when execution leaves the scope, even if an unhandled exception is thrown.

| Syntax Form | Example | Scope Lifetime |
|---|---|---|
| **Classic `using` block** | `using (var f = File.Open(...)) { ... }` | Enclosed within curly braces `{ }` |
| **Modern `using` declaration** | `using var f = File.Open(...);` | Extends to the end of the enclosing block |

> **Tip:** Modern C# **`using` declarations** eliminate unnecessary indentation levels. The object is disposed automatically when the containing method or block exits.

## See it

Compare classic using blocks with modern using declarations:

```csharp
using System.IO;

// Modern concise using declaration:
public void WriteLog(string message)
{
    // stream and writer are disposed automatically when WriteLog returns!
    using var stream = new FileStream("app.log", FileMode.Append);
    using var writer = new StreamWriter(stream);

    writer.WriteLine($"[{DateTime.UtcNow:O}] {message}");
}

// What the compiler generates behind the scenes:
// FileStream stream = new FileStream(...);
// try { ... } finally { stream.Dispose(); }
```

The compiler translates `using` into a rock-solid `try/finally` block ensuring `Dispose()` always runs.

## Go deeper

For asynchronous operations (like closing an active network stream or database transaction), .NET provides **`IAsyncDisposable`** and **`await using`**:
`await using var connection = new SqlConnection(...);`. This guarantees that cleanup operations that involve I/O wait asynchronously without blocking the calling thread.

Declarative querying with LINQ combined with structured exception handling enables developers to write expressive, reliable data pipelines. Understanding deferred execution ensures that collection transformations run only when needed, while deterministic resource management with IDisposable guarantees that external operating system handles are released promptly under all operational conditions.

## Watch out

- Always wrap types implementing IDisposable in a using statement or using declaration.
- Never access a disposed object; attempting to call methods on an object after Dispose() throws an ObjectDisposedException.

## Remember

- IDisposable provides deterministic cleanup for unmanaged operating system resources.
- The using statement translates to a try/finally block guaranteeing Dispose() is called.
- Modern using declarations dispose the resource when the enclosing method or block exits.
