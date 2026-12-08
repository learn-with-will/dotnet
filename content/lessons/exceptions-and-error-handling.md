---
slug: exceptions-and-error-handling
title: "Exceptions and error handling"
topic: null-safety-and-exceptions
kind: task
summary: "Catch specific exceptions with try/catch/finally, filter with when, throw domain errors, and preserve stack traces with throw;."
goal: "Handle expected failures without exceptions, catch specific exception types cleanly, and throw or rethrow domain exceptions properly."
requires: [nullable-reference-types-guide]
aliases: [try-catch-and-finally, standard-exceptions-and-custom-types]
api: ["try / catch / finally", "throw;", "ArgumentException"]
tags: [exceptions, error-handling, try-catch]
related: [nullable-reference-types-guide, disposable-and-using]
---
## Why you need it

> **Key idea:** Catch **specific** exceptions you can recover from, always clean up in **`finally`**, and never swallow unexpected errors silently.

Corner Café validates inputs with `TryParse` and `TryGetValue` whenever bad input is normal. When an unexpected failure happens—such as invalid order invariants or disk errors—C# uses structured **exceptions**.

## `try`, `catch`, `when`, and `finally`

> **Exception:** an object derived from `System.Exception` thrown when a method cannot complete its work normally.

Order `catch` blocks from most specific to most general. Add a `when` filter (`catch (InvalidOrderException ex) when (ex.Drink == "Espresso")`) to handle a condition without unwinding and rethrowing other cases.

A `finally` block runs whether the `try` block succeeded or threw an exception—making it ideal for cleanup.

| Standard .NET Exception | When to throw it |
|---|---|
| `ArgumentNullException` | A required argument is `null` (`ArgumentNullException.ThrowIfNull(arg)`) |
| `ArgumentOutOfRangeException` | A number is outside allowed bounds (`ArgumentOutOfRangeException.ThrowIfNegativeOrZero(qty)`) |
| `InvalidOperationException` | Object state does not allow the call (e.g., paying an empty order) |
| Custom `Exception` subclass | Domain-specific failure carrying extra fields (`Drink`) |

```csharp
// Program.cs
try
{
    ChargeOrder("Espresso", 0);
}
catch (InvalidOrderException ex) when (ex.Drink == "Espresso")
{
    Console.WriteLine($"Espresso check failed: {ex.Message}");
}
catch (Exception ex)
{
    Console.WriteLine($"Unexpected error: {ex.Message}");
}
finally
{
    Console.WriteLine("Checkout attempt closed.");
}
```

```csharp
// OrderExceptions.cs
static void ChargeOrder(string drink, int cups)
{
    if (cups <= 0) throw new InvalidOrderException(drink, "Quantity must be positive.");
}

class InvalidOrderException(string drink, string message) : Exception(message)
{
    public string Drink { get; } = drink;
}
```

**Result:**

```text
Espresso check failed: Quantity must be positive.
Checkout attempt closed.
```

> **You might think:** Writing `catch (Exception ex) { Log(ex); throw ex; }` keeps the original error location intact.
>
> **Actually:** Writing `throw ex;` **resets** the stack trace to that `catch` line, hiding where the failure really happened! Always write bare `throw;` to rethrow with the original stack trace preserved.

## Try it

**Step 1.** Create `OrderGuard.cs` and run `dotnet run OrderGuard.cs`:

```csharp
// OrderGuard.cs
static void ValidateLine(string? drink, int qty)
{
    ArgumentException.ThrowIfNullOrWhiteSpace(drink);
    ArgumentOutOfRangeException.ThrowIfNegativeOrZero(qty);
    Console.WriteLine($"Valid: {qty}x {drink}");
}

try { ValidateLine("Latte", 2); ValidateLine(" ", 1); }
catch (ArgumentException ex) { Console.WriteLine($"Rejected: {ex.ParamName} - {ex.Message}"); }
```

**Step 2.** Confirm `Valid: 2x Latte` prints first, followed by the exact `ArgumentException` message naming `drink`.

## Common mistakes

- **Swallowing errors with an empty `catch { }`.** Hiding exceptions masks real bugs and leaves corrupt state behind. Catch only types you can handle or log and rethrow with `throw;`.
- **Rethrowing with `throw ex;` instead of `throw;`.** `throw ex;` erases the original failing line from the stack trace.
- **Using exceptions for normal user typos.** Prefer `TryParse` or `TryGetValue` for expected validation paths; reserve exceptions for truly exceptional conditions.

## Recap

- Use built-in guard helpers (`ArgumentNullException.ThrowIfNull`, `ArgumentOutOfRangeException.ThrowIfNegativeOrZero`) to fail fast on bad inputs.
- Catch specific exception types (optionally narrowed with `when`) before general `Exception` handlers, and use `finally` for guaranteed cleanup.
- Always rethrow with bare `throw;` (never `throw ex;`) to keep the original stack trace.
- Create custom `Exception` subclasses only when callers need extra structured properties or distinct catch handling.

**You now know how to throw and catch C# exceptions safely.** Next, lesson 12.3 closes Chapter 12 with `IDisposable` and deterministic `using` resource cleanup.
