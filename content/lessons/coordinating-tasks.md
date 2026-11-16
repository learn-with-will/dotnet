---
slug: coordinating-tasks
title: "Coordinating Tasks with WhenAll and WhenAny"
topic: nullability-and-async
kind: pattern
summary: "Execute asynchronous operations in parallel and aggregate their results cleanly with Task.WhenAll and Task.WhenAny."
tags:
  - whenall
  - whenany
  - parallelism
  - orchestration
related:
  - async-and-await-mechanics
  - task-vs-thread
  - cancellation-tokens
---

> **In one line:** Coordinate concurrent asynchronous tasks using Task.WhenAll (wait for all) and Task.WhenAny (wait for first).

## The idea

When an application needs to fetch data from multiple independent sources (e.g. fetching user profile, order history, and account notifications), executing them sequentially with individual `await` statements means the total duration is the sum of all response times:
`Time = T1 + T2 + T3`.

Because the operations are independent, you can initiate all of them concurrently and await their collective completion in parallel using **`Task.WhenAll`**. Total time becomes only as long as the single slowest operation:
`Time = Max(T1, T2, T3)`.

- **`Task.WhenAll(tasks)`**: Returns a single task that completes when **every** task in the collection has finished. If all tasks return `Task<T>`, it yields an array of results `T[]`.
- **`Task.WhenAny(tasks)`**: Returns a task that completes as soon as **any one** of the supplied tasks finishes. Ideal for timeout races, speculative executions, or consuming the fastest replica.

| Method | Completes When | Returns |
|---|---|---|
| `Task.WhenAll` | All tasks complete | `Task<T[]>` containing all results |
| `Task.WhenAny` | The first task completes | `Task<Task>` representing winning task |

> **Tip:** Do not write `await Task1; await Task2;` for independent requests; initiate both first, and then `await Task.WhenAll(t1, t2)`.

## See it

Fetch multiple resources concurrently with `Task.WhenAll`:

```csharp
using System.Threading.Tasks;

async Task<string> FetchWeatherAsync()
{
    await Task.Delay(150);
    return "Sunny, 22C";
}

async Task<string> FetchStockPriceAsync()
{
    await Task.Delay(100);
    return "$145.20";
}

// 1. Initiate both tasks concurrently WITHOUT awaiting immediately
Task<string> weatherTask = FetchWeatherAsync();
Task<string> stockTask = FetchStockPriceAsync();

// 2. Await both in parallel
string[] results = await Task.WhenAll(weatherTask, stockTask);

Console.WriteLine($"Weather: {results[0]}");
Console.WriteLine($"Stock: {results[1]}");
```

Both delays execute concurrently, completing in ~150ms rather than 250ms.

## Go deeper

If multiple tasks fail during `Task.WhenAll`, awaiting `Task.WhenAll` rethrows the exception of the *first* failed task. However, the task returned by `Task.WhenAll` has an `Exception` property that encapsulates all errors in an `AggregateException.InnerExceptions` collection, allowing you to inspect every individual failure.

## Watch out

- Do not await tasks as you create them if you want them to run concurrently; start all tasks first, then pass them to WhenAll.
- Remember that Task.WhenAny returns the winning task itself; you must await the winning task to extract its result or exception.

## Remember

- Task.WhenAll executes independent asynchronous operations concurrently in parallel.
- Task.WhenAny completes as soon as the first operation finishes.
- Initiating tasks before awaiting dramatically reduces aggregate latency.
