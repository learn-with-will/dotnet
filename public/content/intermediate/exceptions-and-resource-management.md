---
id: lesson-16
slug: exceptions-and-resource-management
title: "Exceptions and Resource Management"
level: intermediate
order: 16
duration: 22
tags:
  - exceptions
  - try-catch
  - idisposable
  - using
  - error-handling
summary: "Handling errors and cleaning up reliably: how exceptions propagate, try/catch/finally, throwing and rethrowing, common and custom exception types, and deterministic resource cleanup with IDisposable and the using statement."
---

# Learning Objectives

By the end of this lesson you will be able to:

- Explain how **exceptions** propagate and handle them with **`try`/`catch`/`finally`**.
- **Throw** exceptions (and **rethrow** correctly).
- Recognize common **exception types** and create a **custom** one.
- Clean up resources deterministically with **`IDisposable`** and the **`using`** statement.

# Why It Matters

Things go wrong: files vanish, networks drop, input is malformed. **Exceptions** are C#'s mechanism for
signaling and handling errors without cluttering every line with checks. And because the garbage
collector (from Lesson 1) doesn't promptly release files or connections, you need **`using`** to close
them deterministically. Getting both right is the difference between a robust app and a flaky one.

# Concept Explanation

### What exceptions are

An **exception** is an object representing an error. When code `throw`s one, execution stops and the
exception **propagates up** the call stack until a matching `catch` handles it — or, if none does, the
program crashes with an error message and stack trace.

### try / catch / finally

```csharp
try
{
    int value = int.Parse(userInput);   // may throw FormatException
    Console.WriteLine(value * 2);
}
catch (FormatException ex)
{
    Console.WriteLine($"Not a number: {ex.Message}");
}
finally
{
    Console.WriteLine("This always runs.");
}
```

- **`try`** wraps code that might fail.
- **`catch`** handles a specific exception type (you can have several `catch` blocks, most specific first).
- **`finally`** runs **no matter what** — success, handled exception, or not — ideal for cleanup.

### Throwing and rethrowing

Throw when a method can't fulfill its contract:

```csharp
void SetAge(int age)
{
    if (age < 0)
        throw new ArgumentOutOfRangeException(nameof(age), "Age can't be negative");
    // ...
}
```

To rethrow after inspecting, use bare **`throw;`** (preserves the original stack trace). Avoid
`throw ex;`, which resets it.

### Common exception types

- **`ArgumentException`** / **`ArgumentNullException`** / **`ArgumentOutOfRangeException`** — bad arguments.
- **`InvalidOperationException`** — the object is in a wrong state for the call.
- **`FormatException`** — text isn't in the expected format (e.g. `int.Parse("abc")`).
- **`NullReferenceException`** — using a `null` reference (usually a bug to prevent, not catch).
- **`IOException`**, **`FileNotFoundException`** — I/O problems.

### Custom exceptions

Derive from `Exception` when you need a domain-specific error:

```csharp
public class InsufficientFundsException(decimal shortfall)
    : Exception($"Short by {shortfall:C}")
{
    public decimal Shortfall { get; } = shortfall;
}
```

### `IDisposable` and `using`

Types that hold **unmanaged or external resources** (files, network sockets, database connections)
implement **`IDisposable`** with a `Dispose()` method. The **`using`** statement guarantees `Dispose()`
is called when the block ends — even if an exception is thrown:

```csharp
using (var reader = new StreamReader("data.txt"))
{
    string content = reader.ReadToEnd();
    Console.WriteLine(content);
}   // reader.Dispose() called automatically here
```

Since **C# 8**, the **`using` declaration** (no braces) disposes at the end of the enclosing scope:

```csharp
using var reader = new StreamReader("data.txt");
string content = reader.ReadToEnd();
// reader disposed at the end of the method
```

This is the *deterministic* cleanup the GC can't give you.

### When to catch

Only catch exceptions you can **do something about** (log, retry, show a friendly message, fall back).
Don't catch and ignore — a swallowed exception hides bugs.

# Key Terminology

- **Exception** — an object representing a runtime error that propagates up the call stack.
- **`try`/`catch`/`finally`** — attempt code / handle an error type / always-run cleanup.
- **Throw / rethrow** — raise an exception / re-raise it with `throw;` (preserving the stack trace).
- **`IDisposable`** — interface with `Dispose()` for releasing resources.
- **`using` statement/declaration** — guarantees `Dispose()` is called deterministically.
- **Custom exception** — a class deriving from `Exception` for a domain-specific error.

# Options and Trade-offs

| Decision | Option A | Option B | How to choose |
| -------- | -------- | -------- | ------------- |
| Expected failure | **`TryParse`/`Try…` pattern** | throw/catch | Use `Try…` for routine "might not work" cases; exceptions for truly exceptional conditions. |
| Catch scope | **specific type** | `catch (Exception)` | Catch the specific type you can handle; a broad catch only at top-level boundaries (and rethrow/log). |
| Cleanup | **`using`** | manual `try/finally` + `Dispose` | `using` for anything `IDisposable`; manual only in unusual control flow. |

# Worked Example

Read a file safely, cleaning up no matter what:

```csharp
string ReadConfig(string path)
{
    try
    {
        using var reader = new StreamReader(path);   // disposed automatically
        return reader.ReadToEnd();
    }
    catch (FileNotFoundException)
    {
        return "{}";                                 // fall back to empty config
    }
    catch (IOException ex)
    {
        Console.Error.WriteLine($"I/O error: {ex.Message}");
        throw;                                       // rethrow — can't handle it here
    }
}
```

The `using` declaration guarantees the file handle is released even if reading throws; the specific
`catch` blocks handle a missing file gracefully and rethrow unexpected I/O errors after logging.

# Real World Analogy

`try`/`catch`/`finally` is a **safety net** under a trapeze act: `try` is the routine, `catch` is the
net that saves a specific kind of fall, and `finally` is the crew that tidies the stage whether or not
anyone fell. `using` is an automatic light-switch: it turns the equipment off the moment you leave the
room, even if you leave in a hurry (an exception).

# Examples

## Example 1 — Basic: guard clauses

`ArgumentNullException.ThrowIfNull(order);` at the top of a method rejects bad input immediately with a
clear error, instead of failing mysteriously later.

**Why this works:** failing fast with a precise exception makes bugs obvious and easy to locate.

## Example 2 — Real-world: reliable cleanup

A database call wrapped in `using var connection = ...;` closes the connection even if the query throws —
no leaked connections exhausting the pool.

**Why this works:** `using` calls `Dispose()` on the way out, guaranteed, exception or not.

## Example 3 — Pitfall: swallowing exceptions

```csharp
try { DoWork(); }
catch { }   // silently ignores everything
```

**Why this bites:** real errors vanish with no log and no signal, so the program limps on in a broken
state and the bug is nearly impossible to find. Catch specific types and at least log.

# Common Mistakes

- **Swallowing exceptions** with an empty `catch`. Handle or log; don't hide.
- **Using `throw ex;` to rethrow.** It resets the stack trace — use bare `throw;`.
- **Catching `Exception` everywhere.** Catch the specific type you can handle.
- **Forgetting to dispose.** Use `using` for anything `IDisposable`; relying on the GC leaks resources.
- **Using exceptions for normal control flow.** Prefer `TryParse`-style APIs for expected cases.

# Best Practices

- Throw **specific** exception types with clear messages; validate arguments with guard clauses.
- Catch **only what you can handle**, most specific first; **rethrow** with `throw;` otherwise.
- Wrap `IDisposable` resources in **`using`** (statement or declaration).
- Reserve exceptions for **exceptional** situations; use `Try…` patterns for routine failures.

# Summary

- **Exceptions** signal errors and **propagate up** until a matching **`catch`** handles them.
- **`try`/`catch`/`finally`**: attempt, handle a specific type, and always-run cleanup.
- **Throw** meaningful exceptions; **rethrow** with bare `throw;` to keep the stack trace.
- Implement/consume **`IDisposable`** and use **`using`** for deterministic cleanup the GC won't do.
- Don't swallow exceptions or use them for ordinary control flow.

# Flash Cards

Q: What happens when code throws an exception that nothing catches?
A: It propagates up the call stack; if no matching catch is found, the program terminates with the error message and a stack trace.

Q: What is the finally block for?
A: Code that must run no matter what — whether the try succeeded, threw and was caught, or threw and wasn't — typically cleanup.

Q: Why use bare `throw;` instead of `throw ex;` when rethrowing?
A: `throw;` preserves the original stack trace; `throw ex;` resets it, losing information about where the error originated.

Q: What does IDisposable + using give you that the garbage collector doesn't?
A: Deterministic cleanup — Dispose() is called promptly when the using block/scope ends, releasing files, connections, etc., rather than "sometime later."

Q: When should you use a Try... method (like TryParse) instead of catching an exception?
A: For expected, routine failures (e.g., parsing user input). Reserve exceptions for genuinely exceptional conditions.

Q: Why is an empty `catch { }` dangerous?
A: It swallows all errors silently, hiding bugs and letting the program continue in a broken state with no log or signal.

# Exercises

### Easy
Write a method that parses a string to `int` inside a `try`/`catch (FormatException)` and prints a
friendly message on failure. Add a `finally` that prints "done".

### Medium
Create a custom `WithdrawalException` (deriving from `Exception`) thrown by a `Withdraw` method when the
amount exceeds the balance. Catch it at the call site and show the shortfall.

### Challenging
Write a function that copies text from one file to another using `using` declarations for both streams,
and `try`/`catch` to handle `FileNotFoundException` and general `IOException` differently (fall back vs
rethrow). Explain how `using` guarantees both files are closed even on error.

# Further Reading

- .NET — *Exceptions and exception handling*: <https://learn.microsoft.com/dotnet/csharp/fundamentals/exceptions/>
- .NET — *`try`/`catch`/`finally`*: <https://learn.microsoft.com/dotnet/csharp/language-reference/statements/exception-handling-statements>
- .NET — *Best practices for exceptions*: <https://learn.microsoft.com/dotnet/standard/exceptions/best-practices-for-exceptions>
- .NET — *`IDisposable`*: <https://learn.microsoft.com/dotnet/api/system.idisposable>
- .NET — *`using` statement*: <https://learn.microsoft.com/dotnet/csharp/language-reference/statements/using>
