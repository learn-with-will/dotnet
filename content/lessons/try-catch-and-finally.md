---
slug: try-catch-and-finally
title: "Structured Exception Handling"
topic: linq-and-exceptions
kind: technique
summary: "Catch runtime faults gracefully, filter exceptions with when clauses, and guarantee execution via finally."
tags:
  - exceptions
  - try-catch
  - finally
  - error-handling
related:
  - standard-exceptions-and-custom-types
  - idisposable-and-using-statements
  - garbage-collector-suppression
---

> **In one line:** Handle runtime faults using try, catch specific exception types, apply when filters, and ensure cleanup with finally.

## The idea

Runtime errorsâ€”such as lost network connections, missing files, or invalid inputâ€”are signaled in .NET using **exceptions**. Unhandled exceptions terminate the application process immediately.

Structured exception handling uses four core keywords:
- **`try`**: Encloses code that may potentially throw an exception.
- **`catch (ExceptionType ex)`**: Intercepts matching exceptions. You should always catch the most specific exception type possible.
- **`when (condition)`**: Exception filters that inspect the exception state before unwinding the call stack.
- **`finally`**: A block guaranteed to execute regardless of whether an exception occurred, was caught, or returned early. Ideal for resource cleanup.

| Keyword | Purpose | Notes |
|---|---|---|
| `try` | Guards code that could fail | Must be followed by `catch` or `finally` |
| `catch` | Handles specific exception type | Ordered from most specific to least specific |
| `when` | Conditional exception filter | Stack is preserved if condition is false |
| `finally` | Guaranteed cleanup execution | Runs even if `try` block returns early |

> **Watch out:** If you catch an exception and need to rethrow it, always write **`throw;`** by itself. Never write `throw ex;`, as that wipes out the original call stack trace, making debugging almost impossible!

## See it

Implement resilient exception handling with specific catches and filters:

```csharp
using System.IO;

try
{
    string content = File.ReadAllText("settings.json");
    Console.WriteLine($"Config loaded: {content.Length} bytes");
}
catch (FileNotFoundException ex)
{
    Console.WriteLine($"File missing: {ex.FileName}. Using default settings.");
}
catch (IOException ex) when (ex.HResult == -2147024864) // Filter by HResult
{
    Console.WriteLine("File is currently locked by another process.");
}
catch (Exception ex)
{
    Console.WriteLine($"Unexpected error: {ex.Message}");
    throw; // Rethrow while PRESERVING original stack trace!
}
finally
{
    Console.WriteLine("Configuration load attempt finished.");
}
```

The `finally` block runs under all circumstances, ensuring cleanup.

## Go deeper

Exception filters (`catch (HttpRequestException ex) when (ex.StatusCode == HttpStatusCode.NotFound)`) have a profound architectural advantage: they evaluate *before* the call stack unwinds. If the filter condition is false, the CLR continues searching up the stack without executing the catch block, preserving the exact memory dump and stack frames for crash diagnostics.

## Watch out

- Never catch generic Exception and swallow it with an empty block catch { }; this hides critical system bugs.
- Always rethrow with bare throw; never throw ex; which resets the stack trace.

## Remember

- Order catch blocks from most specific exception types to most general.
- Use when clauses to filter exceptions conditionally without unwinding the stack.
- The finally block is guaranteed to execute for reliable cleanup.
