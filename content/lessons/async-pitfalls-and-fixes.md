---
slug: async-pitfalls-and-fixes
title: "Avoiding async void and deadlocks"
topic: async-programming
kind: troubleshoot
summary: "Diagnose UI or legacy deadlocks from .Result and .Wait(), unhandled crashes from async void, and thread-pool starvation."
goal: "Spot and fix blocking .Result/.Wait() deadlocks and unhandled async void crashes using async all the way down."
requires: [tasks-and-cancellation]
aliases: [avoiding-async-void-and-deadlocks]
api: ["async Task", "ConfigureAwait(false)", "await"]
tags: [async, deadlocks, troubleshooting, tasks]
related: [async-await-mechanics, tasks-and-cancellation]
---
## What you see

A Corner Café desktop tool or ASP.NET endpoint freezes completely—never returning—or crashes the entire process without entering your `try { ... } catch` block:

```csharp
// BrokenSyncOverAsync.cs (DO NOT COPY)
public string GetMenu()
{
    return FetchMenuAsync().Result; // Freezes under a SynchronizationContext, or starves threads!
}

public async void SaveShiftLog()
{
    await Task.Delay(50);
    throw new IOException("Disk full"); // Crashes process; callers cannot await or catch!
}
```

## Why it happens

1. **Sync-over-async deadlock (`.Result` / `.Wait()`):** In environments with a single-threaded `SynchronizationContext` (such as UI apps or legacy ASP.NET), `FetchMenuAsync()` queues its continuation back onto that single context thread—which is blocked waiting on `.Result`! Neither can proceed.
2. **Thread-pool starvation:** Even in ASP.NET Core (which has no `SynchronizationContext`), `.Result` parks a thread-pool thread doing nothing, starving incoming requests under load.
3. **`async void` cannot be awaited:** Callers get no `Task` handle, so exceptions inside `async void` escape straight to the synchronization context and tear down the process.

## How to fix it

**Step 1. Go `async` all the way.** Replace `.Result` / `.Wait()` with `await` and change return types from `string` to `Task<string>`:

```csharp
// FixedAsync.cs
public async Task<string> GetMenuAsync(CancellationToken ct = default)
{
    return await FetchMenuAsync(ct);
}
```

**Step 2. Replace `async void` with `async Task`.** Reserve `async void` strictly for top-level UI/framework event handlers (`button.Click += async (s, e) => ...`), wrapped in `try`/`catch`.

**Step 3. Use `ConfigureAwait(false)` in reusable libraries.** Library code that never touches UI controls can write `await stream.ReadAsync(buf, ct).ConfigureAwait(false);` so it never forces continuations back onto a caller's UI context.

| Broken Pattern | Symptom | Clean Fix |
|---|---|---|
| `task.Result` or `task.Wait()` | Deadlock or thread-pool starvation | `await task` (`async Task` up the stack) |
| `async void DoWork()` | Uncatchable crash / race condition | `async Task DoWorkAsync()` |
| `Task.WaitAll(...)` | Blocks threads | `await Task.WhenAll(...)` |

## Recap

- Never block on tasks with `.Result`, `.Wait()`, or `.GetAwaiter().GetResult()` inside async workflows.
- Always return `Task` or `Task<T>` from async methods; reserve `async void` strictly for event handlers with `try`/`catch`.
- Go `async` all the way from database/HTTP calls up to the endpoint or entry point (`async Task Main`).
- Add `.ConfigureAwait(false)` in general-purpose NuGet libraries that do not need the caller's context.

**You have finished chapter 15.** Next, chapter 16 wires services cleanly using Dependency Injection, Configuration, `Options`, `ILogger`, and `IHttpClientFactory`.
