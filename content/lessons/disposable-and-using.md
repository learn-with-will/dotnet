---
slug: disposable-and-using
title: "IDisposable, using and resource cleanup"
topic: null-safety-and-exceptions
kind: task
summary: "Release files, database connections, and sockets deterministically with IDisposable and using declarations."
goal: "Clean up unmanaged and external resources deterministically using using declarations and implement IDisposable cleanly."
requires: [exceptions-and-error-handling]
aliases: [idisposable-and-using-statements, garbage-collector-suppression]
api: ["IDisposable", "using var", "IAsyncDisposable"]
tags: [idisposable, using, gc, resources]
related: [exceptions-and-error-handling, files-and-streams]
---
## Why you need it

> **Key idea:** The garbage collector cleans **managed memory** when it chooses; **`IDisposable` + `using`** cleans files, sockets, and database connections **the moment scope ends**.

Suppose Corner Café opens a daily receipt log file and leaves it open until the GC eventually collects the handle. Another process—or your own test—trying to read that file hits a locked-file error.

## Deterministic cleanup with `using`

> **`IDisposable`:** a standard .NET interface with a single `Dispose()` method for deterministically releasing unmanaged or external resources.

When you mark a variable **`using var`**, the compiler wraps the rest of the enclosing block in a hidden `try ... finally` that calls `Dispose()` automatically—even if an exception is thrown!

```csharp
// Program.cs
using var printer = new TicketSession("Register-1");
printer.WriteLine("Espresso x2  $6.00");
Console.WriteLine("Finished writing inside scope.");

sealed class TicketSession(string name) : IDisposable
{
    private bool _disposed;
    public void WriteLine(string text)
    {
        ObjectDisposedException.ThrowIf(_disposed, this);
        Console.WriteLine($"[{name}] {text}");
    }
    public void Dispose()
    {
        if (_disposed) return;
        _disposed = true;
        Console.WriteLine($"[{name}] Session closed.");
    }
}
```

**Result:**

```text
[Register-1] Espresso x2  $6.00
Finished writing inside scope.
[Register-1] Session closed.
```

Use a `using (var res = ...) { ... }` block instead of `using var` whenever you want `Dispose()` to run early before the method finishes. For async cleanup (such as streams or database contexts), implement `IAsyncDisposable` and write `await using var`.

> **You might think:** Every class needs a finalizer (`~ClassName()`) so the GC frees its resources.
>
> **Actually:** Only classes directly holding **raw unmanaged OS handles** (like `IntPtr`) ever need a finalizer—and if they have one, `Dispose()` calls `GC.SuppressFinalize(this)` so the GC skips running the finalizer twice. Everyday managed classes only implement `IDisposable` to dispose their own `IDisposable` fields.

## Try it

**Step 1.** Create `ScopedLog.cs` and run `dotnet run ScopedLog.cs` using an explicit `using (...) { ... }` block so `Dispose()` runs before `"After block"` prints:

```csharp
// ScopedLog.cs
using (var session = new TempSession())
{
    Console.WriteLine("Inside using block");
}
Console.WriteLine("After using block");

sealed class TempSession : IDisposable
{
    public void Dispose() => Console.WriteLine("Disposed cleanly");
}
```

**Result:**

```text
Inside using block
Disposed cleanly
After using block
```

**Step 2.** Replace the `using (...) { ... }` block with `using var session = new TempSession();` and observe how `"After using block"` prints *before* `"Disposed cleanly"`.

## Common mistakes

- **Forgetting `using` on `FileStream`, `StreamWriter`, or `DbContext`.** Without `using`, file locks or database connections stay open until GC runs—or leak under load.
- **Returning an `IDisposable` created with `using var` inside a helper method.** `using var` disposes the object right as the helper returns, handing the caller an already-disposed object (`ObjectDisposedException`).
- **Making `Dispose()` throw exceptions.** Keep `Dispose()` idempotent (safe to call twice) and avoid throwing inside cleanup code.

## Recap

- Managed memory cleanup by the GC is non-deterministic; external handles (files, HTTP streams, DB connections) require deterministic `IDisposable` cleanup.
- `using var` calls `Dispose()` safely at the end of the enclosing scope, even when an exception occurs.
- Use `using (...) { ... }` when you need a resource closed earlier in a method, and `await using` for `IAsyncDisposable`.
- Skip custom finalizers unless wrapping raw unmanaged handles directly (in which case `Dispose()` calls `GC.SuppressFinalize(this)`).

**You have finished chapter 12.** Next, chapter 13 reads and writes files, streams, `System.Text.Json`, and modern `DateOnly`/`TimeOnly`/`TimeProvider` APIs.
