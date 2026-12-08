---
slug: debugging-dotnet-apps
title: "Reading stack traces and debugging"
topic: performance-and-diagnostics
kind: troubleshoot
summary: "Read .NET stack traces from top to bottom, inspect InnerException and debugger variables, and diagnose classic C# bugs with dotnet CLI tools."
goal: "Pinpoint failing frames in .NET stack traces, inspect inner exceptions, and use dotnet diagnostics tools to isolate bugs."
requires: [span-and-memory]
aliases: []
api: ["Exception.ToString()", "InnerException", "dotnet-counters"]
tags: [debugging, stack-trace, diagnostics, troubleshooting]
related: [span-and-memory, exceptions-and-error-handling]
---
## What you see

A Corner Café service throws an unhandled exception in logs or silently produces wrong output:

```text
System.Collections.Generic.KeyNotFoundException: The given key 'Matcha' was not present in the dictionary.
   at System.Collections.Generic.Dictionary`2.get_Item(TKey key)
   at CafeCli.Orders.LookupDrink(String name) in /app/CafeCli/Orders.cs:line 18
   at CafeCli.Orders.ProcessOrder() in /app/CafeCli/Orders.cs:line 12
   at Program.<Main>$(String[] args) in /app/CafeCli/Program.cs:line 4
```

Or your app stays alive with baffling behavior:
- An EF Core or HTTP endpoint returns stale data or throws `ObjectDisposedException` under load.
- A loop of lambdas prints the final index on every button click.
- An app freezes or leaks connections with no exception thrown at all.

## Why it happens

1. **.NET prints stack frames top-down (newest first):** Unlike Python (which prints bottom-up), .NET prints the **exception type and message on line 1**, followed immediately by the **failing frame** at the top and its callers underneath.
2. **Wrapped exceptions hide inside `InnerException`:** Database and HTTP libraries often wrap the real root cause inside `ex.InnerException` (or `AggregateException.InnerExceptions`). Printing only `ex.Message` hides the real reason!
3. **Classic .NET root causes behind silent or cryptic bugs:**

| Symptom | Usual cause | Where it was taught |
|---|---|---|
| `KeyNotFoundException` on dictionary lookup | Indexing `dict[key]` instead of `TryGetValue` | Lesson 5.2 |
| `ObjectDisposedException` on `DbContext` | Captive `Scoped` service inside a `Singleton`, or returning after `using` | Lessons 12.3, 16.1 |
| Loop callbacks all print the final counter | Lambda closure captured the `for` loop variable `i` directly | Lesson 10.2 |
| Endpoint hangs or starves threads | Blocking `.Result` / `.Wait()` or `async void` | Lesson 15.3 |

## How to fix it

**Step 1. Log `ex.ToString()` (or structured `logger.LogError(ex, "...")`), never just `ex.Message`.** `ToString()` includes the full chain of `InnerException` details plus line numbers when `.pdb` debug symbols are present.

**Step 2. Jump to the first frame belonging to your own namespace.** In the trace above, line 1 of the frames is `Dictionary.get_Item`, so jump to the first `CafeCli` line right below it (`/app/CafeCli/Orders.cs:line 18`).

**Step 3. Use breakpoints or live CLI diagnostics.** Set a breakpoint in VS / VS Code / Rider (or `System.Diagnostics.Debugger.Break()` locally), and install Microsoft's diagnostic tools to inspect live production metrics without restarting:

```bash
dotnet tool install --global dotnet-counters
dotnet-counters monitor --process-id <PID>
```

Watch `System.Runtime` counters (`gc-heap-size`, `threadpool-queue-length`, `exception-count`) to spot memory leaks or thread-pool starvation immediately.

## Recap

- .NET stack traces list the exception and failing site at the **top** and callers below—start at the top and find the first frame in your own code.
- Always log full exceptions (`logger.LogError(ex, ...)` or `ex.ToString()`) so `InnerException` root causes are never hidden.
- Check the four classic suspects early: `dict[key]`, captive/disposed `Scoped` services, loop closures, and sync-over-async `.Result`.
- Use `dotnet-counters` (and `dotnet-trace` / `dotnet-dump`) to diagnose live CPU, memory, and thread-pool issues.

**You have finished chapter 19.** Next, chapter 20 ships your app with publish modes, Native AOT, containers, and the Corner Café Web API capstone.
