---
slug: cancellation-tokens
title: "Cancellation Tokens in Async Pipelines"
topic: nullability-and-async
kind: technique
summary: "Propagate user cancellation requests and timeouts cooperatively across asynchronous operations."
tags:
  - cancellation-token
  - timeouts
  - async
  - cooperative-cancellation
related:
  - async-and-await-mechanics
  - avoiding-async-void-and-deadlocks
  - coordinating-tasks
---

> **In one line:** Use CancellationToken to propagate cooperative cancellation and timeouts across asynchronous pipelines.

## The idea

If a user navigates away from a webpage, closes a modal, or an HTTP request exceeds a 5-second timeout, running operations should abort immediately rather than wasting CPU, memory, and database connections.

In .NET, cancellation is **cooperative**, managed through two linked types:
- **`CancellationTokenSource` (CTS)**: The controller that initiates cancellation (manually via `.Cancel()` or automatically after a timeout via `.CancelAfter(TimeSpan)`).
- **`CancellationToken` (CT)**: The lightweight token passed downward through method parameters. Operations inspect the token and abort gracefully if cancellation is requested.

When cancellation is triggered, operations throw an **`OperationCanceledException`** (or `TaskCanceledException`).

| Type | Role | Creation / Usage |
|---|---|---|
| `CancellationTokenSource` | Manages and triggers cancellation | `using var cts = new CancellationTokenSource(3000);` |
| `CancellationToken` | Passed to async methods | `await Task.Delay(5000, cts.Token);` |
| `token.ThrowIfCancellationRequested()` | Checks token and throws if canceled | Inside long-running CPU loops |

> **Tip:** ASP.NET Core automatically supplies a `CancellationToken` for every HTTP request (representing the client closing the browser connection). Always accept a `CancellationToken` in Web API endpoints and pass it to downstream database and HTTP calls.

## See it

Implement cooperative cancellation with a timeout:

```csharp
using System.Threading;
using System.Threading.Tasks;

// Create cancellation source with an automatic 200ms timeout
using var cts = new CancellationTokenSource(TimeSpan.FromMilliseconds(200));

try
{
    Console.WriteLine("Starting operation (will timeout after 200ms)...");
    await LongRunningServiceAsync(cts.Token);
}
catch (OperationCanceledException)
{
    Console.WriteLine("Operation was canceled gracefully due to timeout.");
}

async Task LongRunningServiceAsync(CancellationToken cancellationToken)
{
    // Pass token to all supporting BCL methods
    await Task.Delay(1000, cancellationToken);
    Console.WriteLine("Completed successfully (not reached).");
}
```

The `Task.Delay` call aborts at 200ms, throwing an `OperationCanceledException`.

## Go deeper

Inside long-running CPU loops where no sub-methods take a token, you must check the token manually by invoking `cancellationToken.ThrowIfCancellationRequested()` periodically. If cancellation was requested, it immediately throws and halts the loop.

## Watch out

- Remember that CancellationTokenSource implements IDisposable; always dispose it with using.
- Cancellation is cooperative; if you do not pass the token to underlying async methods, they cannot cancel.

## Remember

- Cancellation in .NET is cooperative, driven by CancellationTokenSource and CancellationToken.
- Pass CancellationToken to all downstream async I/O and database calls.
- Canceled operations throw OperationCanceledException for structured handling.
