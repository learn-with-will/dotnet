---
slug: garbage-collector-suppression
title: "The Standard Dispose Pattern"
topic: linq-and-exceptions
kind: pattern
summary: "Implement the dispose pattern and notify the garbage collector with GC.SuppressFinalize."
tags:
  - dispose-pattern
  - gc
  - finalizer
  - unmanaged
related:
  - try-catch-and-finally
  - standard-exceptions-and-custom-types
  - idisposable-and-using-statements
---

> **In one line:** Implement the Dispose pattern and call GC.SuppressFinalize to prevent redundant finalizer execution.

## The idea

When authoring a class that encapsulates unmanaged resources directly, you must implement the **Standard Dispose Pattern**.

The pattern coordinates two paths of cleanup:
1. **Manual Cleanup (Deterministic)**: The caller properly invokes `Dispose()` via a `using` statement. Resources are released immediately.
2. **Finalizer Cleanup (Safety Net)**: The caller forgot to call `Dispose()`. The CLR **finalizer** (`~MyClass()`) runs as a last resort during garbage collection.

When `Dispose()` is called explicitly, you must call **`GC.SuppressFinalize(this)`**. This tells the Garbage Collector: "This object has already been cleaned up; do not run its finalizer." Skipping the finalizer dramatically optimizes GC performance.

| Method | Invocation | Responsibility |
|---|---|---|
| `Dispose()` | Called by user / `using` | Frees managed + unmanaged; calls `GC.SuppressFinalize` |
| `Dispose(bool disposing)` | Internal helper | If `disposing == true`, frees both; if `false`, unmanaged only |
| `~MyClass()` (Finalizer) | Called by CLR GC thread | Last-chance cleanup if user forgot `using` |

> **Tip:** In 99% of modern applications, you do not write finalizers. You encapsulate raw handles in `SafeHandle` classes provided by the BCL, which handle finalization automatically.

## See it

Implement the standard disposable pattern:

```csharp
public class ResourceHolder : IDisposable
{
    private bool _disposed;

    public void Dispose()
    {
        Dispose(disposing: true);
        GC.SuppressFinalize(this); // Remove from finalization queue
    }

    protected virtual void Dispose(bool disposing)
    {
        if (_disposed) return;
        if (disposing)
        {
            // Free managed objects
        }
        // Free unmanaged OS handles
        _disposed = true;
    }

    ~ResourceHolder() => Dispose(disposing: false);
}
```

## Go deeper

Finalizers introduce severe GC overhead. Objects with finalizers cannot be reclaimed in a single GC pass. The GC promotes them to the next generation, places them into a finalization queue, and waits for a dedicated finalizer thread to run. Calling `GC.SuppressFinalize` removes the object from the finalization queue, allowing instant memory reclamation.

## Watch out

- Do not implement a finalizer (~ClassName) unless your class directly holds raw unmanaged IntPtr handles.
- Inside a finalizer (disposing == false), never touch managed objects because they may have already been garbage-collected.

## Remember

- The standard Dispose pattern provides deterministic cleanup with a finalizer safety net.
- Always call GC.SuppressFinalize(this) inside Dispose() to optimize garbage collection.
- Prefer SafeHandle over writing custom finalizers.
