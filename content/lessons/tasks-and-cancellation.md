---
slug: tasks-and-cancellation
title: "Coordinating tasks and cancellation"
topic: async-programming
kind: task
summary: "Run independent async calls concurrently with Task.WhenAll, propagate CancellationToken, and stream results with IAsyncEnumerable<T>."
goal: "Coordinate parallel async I/O with Task.WhenAll, respect CancellationToken timeouts, and stream data via await foreach."
requires: [async-await-mechanics]
aliases: [cancellation-tokens, coordinating-tasks]
api: ["Task.WhenAll", "CancellationToken", "IAsyncEnumerable<T>"]
tags: [async, cancellation, concurrency, tasks]
related: [async-await-mechanics, async-pitfalls-and-fixes]
---
## Why you need it

> **Key idea:** Use **`Task.WhenAll`** to run independent async I/O in parallel, and thread **`CancellationToken`** through every async method so cancelled requests stop wasting work.

Suppose Corner Café fetches espresso and oat-latte supplier quotes that each take 60 ms. Awaiting them one after another takes 120 ms; starting both tasks and awaiting `Task.WhenAll` finishes in ~60 ms. And if a customer closes their browser tab, `CancellationToken` aborts pending work cleanly.

## Running tasks concurrently and cancelling cleanly

> **`CancellationToken`:** a lightweight cooperative signal passed into async methods so callers or timeouts can request cancellation without killing threads abruptly.

```csharp
// Program.cs
using var cts = new CancellationTokenSource(TimeSpan.FromMilliseconds(250));

Task<decimal> espressoTask = QuoteAsync("Espresso", 40, cts.Token);
Task<decimal> latteTask = QuoteAsync("Oat Latte", 60, cts.Token);
decimal[] quotes = await Task.WhenAll(espressoTask, latteTask);
Console.WriteLine($"Quotes total: ${quotes.Sum():F2}");

await foreach (string step in StreamBrewStepsAsync(cts.Token))
{
    Console.WriteLine(step);
}
```

```csharp
// BrewHelpers.cs
using System.Runtime.CompilerServices;

static async Task<decimal> QuoteAsync(string drink, int delayMs, CancellationToken ct)
{
    await Task.Delay(delayMs, ct);
    return drink == "Espresso" ? 3.00m : 4.75m;
}

static async IAsyncEnumerable<string> StreamBrewStepsAsync(
    [EnumeratorCancellation] CancellationToken ct = default)
{
    foreach (string step in new[] { "Grind", "Tamp", "Extract" })
    {
        await Task.Delay(20, ct);
        yield return step;
    }
}
```

**Result:**

```text
Quotes total: $7.75
Grind
Tamp
Extract
```

> **You might think:** Using `await Task.WhenAll(...)` means the first failure stops immediately and throws away other exceptions.
>
> **Actually:** `Task.WhenAll` waits for all tasks to finish; `await` unwraps the first exception, while `whenAllTask.Exception` (`AggregateException`) still holds every failure if you inspect it.

## Try it

**Step 1.** Create `TimeoutDemo.cs` and run `dotnet run TimeoutDemo.cs`:

```csharp
// TimeoutDemo.cs
using var cts = new CancellationTokenSource(TimeSpan.FromMilliseconds(30));
try
{
    await Task.Delay(TimeSpan.FromSeconds(5), cts.Token);
}
catch (OperationCanceledException)
{
    Console.WriteLine("Cancelled cleanly without hanging.");
}
```

**Result:**

```text
Cancelled cleanly without hanging.
```

**Step 2.** Increase the timeout to `TimeSpan.FromSeconds(6)` (or shorten the delay to `20` ms) and verify `Task.Delay` completes without throwing.

## Common mistakes

- **Awaiting inside a loop when calls are independent.** Writing `foreach (var id in ids) await FetchAsync(id);` runs calls sequentially. Start the tasks with `.Select(id => FetchAsync(id, ct))` and `await Task.WhenAll(tasks);`.
- **Dropping `CancellationToken` parameters.** Always accept `CancellationToken ct = default` on public async methods and pass `ct` down to EF Core, `HttpClient`, and `Task.Delay`.
- **Swallowing `OperationCanceledException` silently inside low-level helpers.** Let cancellation bubble up to the request boundary unless you specifically handle timeouts there.

## Recap

- Start independent async operations first, then wait for all of them together with `Task.WhenAll` (or the first to finish with `Task.WhenAny`).
- Pass `CancellationToken` through every async boundary; use `CancellationTokenSource(timeout)` for automatic timeouts.
- Catch `OperationCanceledException` only at boundaries where cancellation is an expected outcome.
- Use `IAsyncEnumerable<T>` and `await foreach` to stream async items one by one as they arrive.

**You now know how to coordinate and cancel async tasks.** Next, lesson 15.3 diagnoses the deadlocks and crashes caused by `async void` and `.Result`/`.Wait()`.
