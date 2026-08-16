---
id: lesson-18
slug: asynchronous-programming
title: "Asynchronous Programming"
level: advanced
order: 18
duration: 24
tags:
  - async
  - await
  - task
  - cancellation
  - concurrency
summary: "Non-blocking code with async and await: what a Task represents, why async does not create threads, the difference between I/O-bound and CPU-bound work, running tasks concurrently with WhenAll, cancellation, and the classic pitfalls (async void, blocking on async)."
---

# Learning Objectives

By the end of this lesson you will be able to:

- Use **`async`** and **`await`** with **`Task`** and **`Task<T>`**.
- Explain why **`async` does not create threads** and what `await` actually does.
- Tell **I/O-bound** from **CPU-bound** work and handle each correctly.
- Run work concurrently with **`Task.WhenAll`** and support **cancellation**.
- Avoid the common pitfalls: **`async void`** and **blocking** on async code.

# Why It Matters

Programs spend a lot of time **waiting** — for a web response, a database, a file. Blocking a thread
while waiting wastes resources and can freeze a UI or throttle a server. **Async** lets a thread do
other work while the wait happens, so apps stay responsive and scale better. It's essential for web
APIs, apps, and anything touching the network.

# Concept Explanation

### What a Task is

A **`Task`** represents an operation that will complete in the future; a **`Task<T>`** will produce a
value of type `T`. It's a *promise*: "this will be done later (maybe with a result)".

### async and await

Mark a method **`async`** and use **`await`** to wait for a task without blocking:

```csharp
async Task<string> FetchTitleAsync(string url)
{
    using var http = new HttpClient();
    string html = await http.GetStringAsync(url);   // await the I/O
    return html.Length > 0 ? "OK" : "empty";
}
```

`await`ing a `Task<string>` gives you the `string` when it's ready. An `async` method that returns a
value has return type `Task<T>`; one that returns nothing returns `Task`. By convention, async method
names end in **`Async`**.

### `async` does not create threads

This is the key idea. `await` does **not** spin up a new thread. When you `await` a genuinely
asynchronous I/O operation, the method **pauses** and **returns the thread** to do other work; when the
I/O finishes, the method **resumes**. So one thread can handle many overlapping waits. Async is about
**not blocking**, not about "running on another thread".

### I/O-bound vs CPU-bound

- **I/O-bound** work (network, disk, database) has true async APIs (`GetStringAsync`,
  `ReadAllTextAsync`). `await` them directly — no thread is tied up during the wait.
- **CPU-bound** work (heavy computation) isn't waiting on I/O; there's nothing to "await". To keep a UI
  responsive, offload it to a background thread with **`Task.Run`**:

  ```csharp
  int result = await Task.Run(() => ExpensiveCompute());
  ```

Don't use `Task.Run` for I/O — the async I/O APIs are already non-blocking.

### Running tasks concurrently

To do several awaits **at once**, start them, then `await Task.WhenAll`:

```csharp
Task<string> a = FetchTitleAsync(url1);
Task<string> b = FetchTitleAsync(url2);
string[] results = await Task.WhenAll(a, b);   // both run concurrently
```

This is much faster than awaiting each in sequence.

### Cancellation

Long-running async work should accept a **`CancellationToken`** so callers can cancel it:

```csharp
async Task DownloadAsync(string url, CancellationToken token)
{
    using var http = new HttpClient();
    string data = await http.GetStringAsync(url, token);   // throws if cancelled
}
```

# Key Terminology

- **`Task` / `Task<T>`** — a future operation / a future value.
- **`async`** — marks a method that can use `await` and returns `Task`/`Task<T>`.
- **`await`** — asynchronously waits for a task, freeing the thread meanwhile.
- **I/O-bound vs CPU-bound** — waiting on external I/O vs doing heavy computation.
- **`Task.Run`** — offload CPU-bound work to a thread-pool thread.
- **`Task.WhenAll`** — await multiple tasks running concurrently.
- **`CancellationToken`** — a signal to cooperatively cancel an operation.

# Options and Trade-offs

| Situation | Do | Don't | Why |
| --------- | -- | ----- | --- |
| Network/disk/db | `await …Async(...)` | `Task.Run` around it | I/O APIs are already non-blocking; `Task.Run` just wastes a thread. |
| Heavy computation | `await Task.Run(Compute)` | run it inline on the UI thread | Offloading keeps the app responsive. |
| Several awaits | `Task.WhenAll` | `await` each in sequence | Concurrency finishes sooner when operations are independent. |
| Need a result now | `await` it | `.Result` / `.Wait()` | Blocking on async can deadlock and defeats the purpose. |

# Worked Example

Fetch several pages concurrently and report their sizes, with cancellation support:

```csharp
async Task<int> PageSizeAsync(HttpClient http, string url, CancellationToken ct)
{
    string html = await http.GetStringAsync(url, ct);
    return html.Length;
}

async Task RunAsync()
{
    using var http = new HttpClient();
    using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(10));

    string[] urls = ["https://example.com", "https://learn.microsoft.com"];
    Task<int>[] tasks = urls.Select(u => PageSizeAsync(http, u, cts.Token)).ToArray();

    int[] sizes = await Task.WhenAll(tasks);   // both downloads run concurrently
    for (int i = 0; i < urls.Length; i++)
        Console.WriteLine($"{urls[i]} → {sizes[i]} chars");
}

await RunAsync();   // top-level await is allowed in Program.cs
```

Both downloads happen at the same time (`WhenAll`); no thread sits blocked during the network waits; and
a 10-second timeout cancels them via the token.

# Real World Analogy

Async is a **restaurant server**, not a **one-customer waiter**. A blocking waiter stands at your table
until your food is cooked, ignoring everyone else. An async server takes your order, then serves other
tables while the kitchen cooks (the `await`), and comes back when your dish is ready. One server (thread)
handles many tables (requests) because nobody stands around waiting.

# Examples

## Example 1 — Basic: await an API call

`string data = await http.GetStringAsync(url);` reads a web resource without blocking the thread, which
can serve other requests meanwhile.

**Why this works:** `GetStringAsync` is true async I/O; `await` releases the thread until the response arrives.

## Example 2 — Real-world: responsive server throughput

An ASP.NET Core endpoint that `await`s its database calls can handle far more concurrent requests than a
blocking one, because threads aren't parked waiting on the DB.

**Why this works:** freed threads pick up other requests during each await.

## Example 3 — Pitfall: blocking on async (deadlock)

Calling `SomeAsync().Result` or `.Wait()` to "get the value now" can **deadlock** (especially in UI or
certain contexts) and, at best, wastes a blocked thread.

**Why this bites:** it re-introduces the blocking async was meant to remove. `await` all the way up
instead — make the caller `async` too.

# Common Mistakes

- **`async void`.** Use `async Task` so callers can await and observe exceptions. Reserve `async void`
  for event handlers only.
- **Blocking with `.Result`/`.Wait()`.** Await instead; blocking risks deadlocks.
- **Wrapping I/O in `Task.Run`.** Call the async I/O API directly; `Task.Run` is for CPU-bound work.
- **Awaiting sequentially when you could parallelize.** Use `Task.WhenAll` for independent operations.
- **Ignoring cancellation.** Accept and honor a `CancellationToken` in long operations.

# Best Practices

- Make methods `async Task`/`async Task<T>` and **await all the way up**; suffix names with `Async`.
- Use the **async I/O APIs** for network/disk/db; use **`Task.Run`** only for CPU-bound work.
- Run independent tasks concurrently with **`Task.WhenAll`**.
- Thread a **`CancellationToken`** through long-running operations.
- Never **block** on async code (`.Result`/`.Wait()`).

# Summary

- A **`Task`** is a future operation; **`async`/`await`** let you wait without blocking the thread.
- **`await` doesn't create a thread** — it frees the current thread until the awaited work completes.
- Use async I/O for **I/O-bound** work; offload **CPU-bound** work with **`Task.Run`**.
- Run independent work concurrently with **`Task.WhenAll`**; support **cancellation** with a token.
- Avoid **`async void`** (except event handlers) and never **block** on async with `.Result`/`.Wait()`.

# Flash Cards

Q: Does using async/await create a new thread?
A: No. await frees the current thread while awaiting (especially for I/O) and resumes when the operation completes. Async is about not blocking, not about running on another thread.

Q: What's the difference between I/O-bound and CPU-bound work in async code?
A: I/O-bound work waits on external resources — use async I/O APIs (await …Async). CPU-bound work computes — offload it with Task.Run to avoid freezing the caller.

Q: How do you run several async operations concurrently and wait for all?
A: Start them (don't await yet), collect the tasks, then `await Task.WhenAll(tasks)` — they run at the same time.

Q: Why avoid `.Result` and `.Wait()` on a Task?
A: They block the calling thread (re-introducing blocking) and can cause deadlocks; await the task instead and make the caller async.

Q: When is async void acceptable?
A: Essentially only for event handlers. Otherwise use async Task so callers can await it and observe exceptions.

Q: What is a CancellationToken for?
A: It lets callers cooperatively cancel a long-running async operation; async APIs throw an OperationCanceledException when the token is signaled.

# Exercises

### Easy
Write `async Task<int> DelayedSquareAsync(int n)` that `await Task.Delay(500)` then returns `n * n`.
Call it with `await` from top-level `Program.cs` and print the result.

### Medium
Given three URLs, fetch their page lengths concurrently with `HttpClient` and `Task.WhenAll`, and print
each length. Compare (conceptually) with awaiting them one-by-one.

### Challenging
Add cancellation to the previous exercise using a `CancellationTokenSource` with a 2-second timeout.
Handle `OperationCanceledException` and print which requests completed. Explain why no threads are
blocked during the downloads.

# Further Reading

- .NET — *Asynchronous programming with async and await*: <https://learn.microsoft.com/dotnet/csharp/asynchronous-programming/>
- .NET — *Async in depth*: <https://learn.microsoft.com/dotnet/csharp/asynchronous-programming/async-scenarios>
- .NET — *Task-based asynchronous pattern (TAP)*: <https://learn.microsoft.com/dotnet/standard/asynchronous-programming-patterns/task-based-asynchronous-pattern-tap>
- .NET — *`Task.WhenAll`*: <https://learn.microsoft.com/dotnet/api/system.threading.tasks.task.whenall>
- .NET — *Cancellation in managed threads*: <https://learn.microsoft.com/dotnet/standard/threading/cancellation-in-managed-threads>
