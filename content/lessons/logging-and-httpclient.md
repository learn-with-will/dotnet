---
slug: logging-and-httpclient
title: "Structured logging and HttpClient"
topic: di-and-config
kind: task
summary: "Emit queryable structured logs with ILogger and [LoggerMessage], and call external APIs safely using IHttpClientFactory."
goal: "Write structured ILogger templates without string interpolation and configure typed HTTP clients with IHttpClientFactory."
requires: [configuration-and-options]
aliases: []
api: ["ILogger<T>", "[LoggerMessage]", "AddHttpClient"]
tags: [logging, httpclient, observability, production]
related: [configuration-and-options, minimal-apis-and-routing]
---
## Why you need it

> **Key idea:** **`ILogger`** keeps log fields structured and searchable, while **`IHttpClientFactory`** manages HTTP connection pooling and DNS updates automatically.

When Corner Café tracks orders or checks an external coffee-bean supplier API, using `Console.WriteLine($"...")` loses log levels and structured fields, while calling `new HttpClient()` per request exhausts OS sockets!

## Structured logging with `ILogger` and `[LoggerMessage]`

> **Structured logging:** logging a message template with named placeholders (such as `"Accepted {Drink} for ${Price}"`) so log sinks can index and query individual fields without regex parsing.

Never pass `$"..."` interpolated strings to `logger.LogInformation`—interpolation flattens values into plain text and runs even when that log level is disabled! Pass template placeholders or use `[LoggerMessage]` source generation for zero-allocation logging:

```csharp
// LoggingDemo.cs
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddHttpClient<SupplierClient>(c => c.BaseAddress = new Uri("https://example.com/"));

using var app = builder.Build();
var logger = app.Services.GetRequiredService<ILogger<Program>>();
CafeLog.OrderAccepted(logger, "Oat Latte", 4.75m);

public sealed class SupplierClient(HttpClient http)
{
    public Task<string> GetStatusAsync(CancellationToken ct) => http.GetStringAsync("status", ct);
}

static partial class CafeLog
{
    [LoggerMessage(Level = LogLevel.Information, Message = "Accepted {Drink} for ${Price}")]
    public static partial void OrderAccepted(ILogger logger, string drink, decimal price);
}
```

**Result:**

```text
info: Program[1313004774]
      Accepted Oat Latte for $4.75
```

## Safe outbound calls with `IHttpClientFactory`

> **You might think:** Creating `using var client = new HttpClient();` inside every method is clean because it disposes right away.
>
> **Actually:** Disposing many `HttpClient` instances leaves underlying TCP sockets in `TIME_WAIT` (**socket exhaustion**), while keeping one static `HttpClient` forever ignores DNS changes! Registering `builder.Services.AddHttpClient<SupplierClient>(...)` lets .NET pool and rotate handlers cleanly.

## Try it

**Step 1.** In a `dotnet new web` project, paste `LoggingDemo.cs` above and run `dotnet run`.

**Step 2.** Add `builder.Logging.SetMinimumLevel(LogLevel.Warning);` before `builder.Build()`, re-run, and confirm the `Information` log is skipped with zero formatting overhead.

## Common mistakes

- **Passing `$"Accepted {drink}"` into `logger.LogInformation(...)`.** Always pass a message template (`logger.LogInformation("Accepted {Drink}", drink)`) so placeholders stay queryable in JSON/OpenTelemetry sinks.
- **Instantiating `new HttpClient()` per request.** Register typed clients with `AddHttpClient<T>()` and accept `HttpClient` in the constructor.
- **Omitting `CancellationToken` on `HttpClient` calls.** Always forward `ct` to `GetStringAsync`, `GetFromJsonAsync`, and `PostAsJsonAsync`.

## Recap

- Log structured message templates (`"Accepted {Drink}"`) or use `[LoggerMessage]` source generation instead of string interpolation.
- Configure log levels per namespace in `appsettings.json` (`Logging:LogLevel`).
- Register typed HTTP clients with `builder.Services.AddHttpClient<TClient>(...)` to avoid both socket exhaustion and stale DNS.
- Always pass `CancellationToken` to async `HttpClient` calls.

**You have finished chapter 16.** Next, chapter 17 builds HTTP endpoints cleanly with ASP.NET Core Minimal APIs, `TypedResults`, middleware, and OpenAPI.
