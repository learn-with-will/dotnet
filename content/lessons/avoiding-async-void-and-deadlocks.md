---
slug: avoiding-async-void-and-deadlocks
title: "Avoiding Async Void and Sync-Over-Async"
topic: nullability-and-async
kind: pitfall
summary: "Avoid unhandled app crashes from async void and deadlock hazards caused by blocking on .Result or .Wait()."
tags:
  - async-void
  - deadlocks
  - pitfalls
  - best-practices
related:
  - async-and-await-mechanics
  - task-vs-thread
  - cancellation-tokens
---

> **In one line:** Always return Task instead of async void, and never block on async tasks using .Result or .Wait().

## The idea

Asynchronous programming introduces two notorious anti-patterns that plague .NET applications:

1. **`async void`**:
   An async method should return `Task` or `Task<T>`. Declaring an async method as `async void` makes it "fire-and-forget": the caller cannot `await` it, and any unhandled exception thrown inside the method cannot be caught by surrounding `try/catch` blocks. The unhandled exception is rethrown directly on the thread pool, crashing the entire application process!
   *The only acceptable exception:* UI event handlers (e.g. `button_Click(object sender, EventArgs e)`).

2. **Sync-Over-Async (`.Result` or `.Wait()`):**
   Calling `.Result` or `.Wait()` synchronously on an incomplete task blocks the current thread until the task finishes. In UI applications (WPF/MAUI) or older ASP.NET apps with synchronization contexts, this causes an immediate **deadlock**: the task needs the main thread to complete, but the main thread is blocked waiting for the task!

| Anti-Pattern | Correct Idiom | Why |
|---|---|---|
| `public async void DoWork()` | `public async Task DoWorkAsync()` | Allows `await` and propagates exceptions |
| `task.Wait();` | `await task;` | Non-blocking; prevents thread pool starvation |
| `var data = task.Result;` | `var data = await task;` | Non-blocking; unwraps real exceptions |

> **Watch out:** In modern ASP.NET Core, blocking on `.Result` may not always deadlock, but it causes severe **thread pool starvation**, slashing server request capacity from thousands of requests per second to dozens.

## See it

Observe the correct asynchronous patterns:

```csharp
using System.Threading.Tasks;

// Bad: async void crashes the application on error!
// public async void BadMethod() { throw new Exception("Boom!"); }

// Good: returns Task, allowing caller to await and catch exceptions
public async Task SafeMethodAsync()
{
    await Task.Delay(100);
    throw new InvalidOperationException("Controlled failure.");
}

try
{
    // Await the task properly; NEVER call SafeMethodAsync().Result!
    await SafeMethodAsync();
}
catch (InvalidOperationException ex)
{
    Console.WriteLine($"Caught safely: {ex.Message}");
}
```

Properly returning `Task` allows the `try/catch` block to intercept the exception.

## Go deeper

When a blocked `.Result` call does fail, it wraps the original error inside a bulky `AggregateException`. When you use `await`, the runtime automatically unwraps the `AggregateException` and throws the clean, original exception with its full call stack intact.

## Watch out

- Never use async void except for top-level event handler signatures.
- Never call .Result, .Wait(), or .GetAwaiter().GetResult() on incomplete tasks; always await.

## Remember

- Always return Task or Task<T> from asynchronous methods; avoid async void.
- async void exceptions cannot be caught by callers and crash the entire process.
- Avoid sync-over-async (.Result / .Wait()) to prevent deadlocks and thread pool starvation.
