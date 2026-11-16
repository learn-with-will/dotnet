---
slug: async-and-await-mechanics
title: "Async and Await Mechanics"
topic: nullability-and-async
kind: concept
summary: "Write asynchronous code that yields thread execution during non-blocking I/O operations using async and await."
tags:
  - async
  - await
  - task
  - non-blocking
related:
  - task-vs-thread
  - avoiding-async-void-and-deadlocks
  - cancellation-tokens
---

> **In one line:** async and await allow non-blocking asynchronous code to be written with the linear readability of synchronous statements.

## The idea

When an application performs Input/Output (I/O) operationsâ€”such as reading a file from disk, querying a remote database, or calling an external web APIâ€”the thread traditionally sits idle, blocked waiting for the hardware or network to reply. On servers handling thousands of requests, blocking threads exhausts the thread pool and crashes throughput.

The **`async`** and **`await`** keywords enable **non-blocking asynchronous programming**:
1. When execution reaches an **`await`** on an incomplete operation, the method pauses and **yields its thread back to the thread pool**.
2. The calling thread is free to handle other requests while the I/O operation is in flight at the operating system device driver level.
3. When the I/O completes, the runtime resumes the method on an available thread pool thread right where it left off.

| Keyword / Type | Role | Return Type |
|---|---|---|
| `async` | Marks method as asynchronous state machine | `Task`, `Task<T>`, or `ValueTask<T>` |
| `await` | Pauses execution until task completes | Unwraps `T` from `Task<T>` |
| `Task` | Represents an ongoing operation with no return | Replaces `void` in async methods |
| `Task<T>` | Represents an ongoing operation returning `T` | Replaces `T` in async methods |

> **Tip:** An async method returning a value should have return type **`Task<T>`**. The `await` expression unwraps the task, yielding a variable of type `T`.

## See it

Fetch external web data asynchronously without blocking threads:

```csharp
using System.Net.Http;
using System.Threading.Tasks;

public static class WebService
{
    private static readonly HttpClient Client = new();

    // Async method returning Task<int>
    public static async Task<int> GetPayloadLengthAsync(string url)
    {
        Console.WriteLine("Initiating non-blocking HTTP request...");

        // Thread is released back to thread pool during network transfer!
        string html = await Client.GetStringAsync(url);

        Console.WriteLine("Response received, resuming execution.");
        return html.Length;
    }
}

// In Program.cs (top-level statements support direct await)
int length = await WebService.GetPayloadLengthAsync("https://example.com");
Console.WriteLine($"Downloaded {length} characters.");
```

The thread is never blocked waiting for network packets.

## Go deeper

The C# compiler translates an `async` method into a generated **state machine struct** implementing `IAsyncStateMachine`. The method code is split across states at each `await` boundary. When awaiting, the method registers a continuation callback with the task's awaiter and returns the `Task` object immediately. When the OS signals completion, the continuation resumes the state machine at the next state.

## Watch out

- Forgetting the await keyword causes the method to execute synchronously up to completion and returns an incomplete Task.
- By convention, always suffix asynchronous method names with "Async" (e.g. FetchDataAsync).

## Remember

- async and await enable non-blocking asynchronous programming.
- await yields the current thread back to the thread pool while I/O is in flight.
- Async methods return Task (for void) or Task<T> (for returning T).
