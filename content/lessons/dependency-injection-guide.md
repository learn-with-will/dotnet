---
slug: dependency-injection-guide
title: "Dependency injection and lifetimes"
topic: di-and-config
kind: concept
summary: "Wire services cleanly with IServiceCollection, pick Singleton, Scoped, or Transient lifetimes, and prevent captive dependency bugs."
goal: "Register services in a .NET DI container, choose between Singleton, Scoped, and Transient lifetimes, and avoid captive dependencies."
requires: [async-pitfalls-and-fixes]
aliases: [service-lifetimes-transient-scoped-singleton, service-collection-and-provider]
api: ["AddSingleton", "AddScoped", "AddTransient"]
tags: [dependency-injection, di, lifetimes, architecture]
related: [interfaces-and-contracts, configuration-and-options]
---
## Why you need it

> **Key idea:** **Dependency injection (DI)** lets a container build and wire services automatically—managing lifetimes and `IDisposable` cleanup so classes stay loosely coupled.

In Chapter 14, you passed `IOrderNotifier` and `TimeProvider` into `OrderManager` by hand. In a real Corner Café backend with dozens of services, database contexts, and loggers, .NET's built-in **DI container** constructs and disposes that object graph for you.

## Service lifetimes: Singleton, Scoped, Transient

> **Dependency injection (DI):** a pattern where an external container supplies a class's dependencies (typically through constructor parameters) instead of the class calling `new`.

| Lifetime | When a new instance is created | Typical Café Service |
|---|---|---|
| `Singleton` | Once per application lifetime | Config options, `TimeProvider.System`, stateless caches |
| `Scoped` | Once per request or manual `CreateScope()` | EF Core `DbContext`, per-request order unit of work |
| `Transient` | Every time a service is requested | Lightweight stateless validators or formatters |

```flow
root: Root Container | app lifetime @primary
sing: Singleton | one shared instance @blue
s1: Scope 1 (Request A) | CreateScope() @green
s2: Scope 2 (Request B) | CreateScope() @green
sc1: Scoped A | OrderBatch #1 @amber
sc2: Scoped B | OrderBatch #2 @amber
tr1: Transient | fresh per injection @red
root -> sing: once
root -> s1: opens scope
root -> s2: opens scope
s1 -> sc1: reuses in Request A
s2 -> sc2: reuses in Request B
s1 -> tr1: creates new each time
```

```csharp
// DiDemo.cs
#:package Microsoft.Extensions.DependencyInjection@10.0.0
using Microsoft.Extensions.DependencyInjection;

var services = new ServiceCollection();
services.AddSingleton<IdGenerator>();
services.AddScoped<OrderBatch>();
services.AddTransient<ReceiptToken>();

using var root = services.BuildServiceProvider(new ServiceProviderOptions { ValidateScopes = true });
using (var scope = root.CreateScope())
{
    var b1 = scope.ServiceProvider.GetRequiredService<OrderBatch>();
    var b2 = scope.ServiceProvider.GetRequiredService<OrderBatch>();
    Console.WriteLine($"Same scope same batch? {ReferenceEquals(b1, b2)}");
    Console.WriteLine($"Transient tokens equal? {b1.Token.Id == scope.ServiceProvider.GetRequiredService<ReceiptToken>().Id}");
}
```

```csharp
// DiServices.cs
sealed class IdGenerator { public Guid Id { get; } = Guid.NewGuid(); }
sealed class ReceiptToken { public Guid Id { get; } = Guid.NewGuid(); }
sealed class OrderBatch(ReceiptToken token) { public ReceiptToken Token { get; } = token; }
```

**Result:**

```text
Same scope same batch? True
Transient tokens equal? False
```

## The captive dependency hazard

> **You might think:** Injecting a `Scoped` service (like EF Core `DbContext`) into a `Singleton` is fine because DI knows how to create both.
>
> **Actually:** The `Singleton` lives forever and traps that single `Scoped` instance inside itself (**captive dependency**), sharing stale or non-thread-safe state across every user! Enable `ValidateScopes = true` (default in ASP.NET Core Development) so .NET throws `InvalidOperationException: Cannot consume scoped service 'OrderBatch' from singleton 'BrokenSingleton'.`.

## Common mistakes

- **Injecting a `Scoped` service into a `Singleton`.** Keep lifetime dependencies flowing only toward equal or longer lifetimes (`Scoped` → `Singleton` is fine; `Singleton` → `Scoped` is a bug).
- **Resolving `Scoped` services directly from the root provider.** When `ValidateScopes` is enabled, calling `root.GetRequiredService<OrderBatch>()` without `CreateScope()` throws `InvalidOperationException`.
- **Using the Service Locator anti-pattern (`IServiceProvider` everywhere).** Inject the exact interface or service you need into the constructor rather than injecting `IServiceProvider` to pull services manually.

## Recap

- Register services on `IServiceCollection` as `Singleton` (app-wide), `Scoped` (per request/scope), or `Transient` (every resolution).
- Use `using var scope = provider.CreateScope();` in console apps or background workers to isolate scoped work and trigger `Dispose()`.
- Never inject a `Scoped` dependency into a `Singleton` (captive dependency); scope validation catches it automatically in Development.
- Prefer constructor injection of explicit dependencies over pulling from `IServiceProvider`.

**You now know how .NET dependency injection and lifetimes work.** Next, lesson 16.2 loads typed settings safely with Configuration and the Options pattern.
