---
slug: service-lifetimes-transient-scoped-singleton
title: "Service Lifetimes: Transient, Scoped, Singleton"
topic: files-and-di
kind: concept
summary: "Choose the proper service lifespan in the dependency injection container to avoid memory leaks and concurrency bugs."
tags:
  - dependency-injection
  - lifetimes
  - transient
  - scoped
  - singleton
related:
  - service-collection-and-provider
  - configuration-providers-and-appsettings
  - options-pattern-and-binding
---

> **In one line:** Dependency injection supports Transient (new every time), Scoped (once per HTTP request), and Singleton (one forever).

## The idea

Modern .NET includes a built-in **Dependency Injection (DI)** container provided by `Microsoft.Extensions.DependencyInjection`. When you register a service with the container, you must choose its **service lifetime**.

Choosing the correct lifetime dictates how often new instances are constructed and how long they live in memory:

1. **Transient (`AddTransient`)**:
   A brand-new instance is created **every single time** it is requested. Ideal for lightweight, stateless utility services.
2. **Scoped (`AddScoped`)**:
   Created **once per scope** (in web apps, once per HTTP request). All components participating in the same HTTP request share the same instance. Disposed automatically when the HTTP request ends. **Mandatory for Entity Framework Core DbContext!**
3. **Singleton (`AddSingleton`)**:
   Created the **very first time** it is requested and lives for the entire duration of the application process. Shared globally across all requests and threads. Must be strictly thread-safe.

| Lifetime | Instantiation Frequency | Typical Use Case | Disposed When |
|---|---|---|---|
| **Transient** | Every time requested | Stateless helpers, calculators | End of scope |
| **Scoped** | Once per HTTP request | `DbContext`, user request context | HTTP request finishes |
| **Singleton** | Once per application | In-memory caches, configuration | Application shuts down |

> **Watch out:** Beware of the **Captive Dependency** anti-pattern: injecting a Scoped service into a Singleton service. The Singleton holds onto the Scoped instance forever, turning it into a de-facto Singleton and causing severe concurrency bugs and memory leaks.

## See it

Register services using all three lifetimes in ASP.NET Core:

```csharp
using Microsoft.Extensions.DependencyInjection;

var services = new ServiceCollection();

// 1. Transient: lightweight, stateless helpers
services.AddTransient<ITransactionHasher, Sha256Hasher>();

// 2. Scoped: shared across single HTTP request (e.g. database context)
services.AddScoped<IOrderRepository, SqlOrderRepository>();

// 3. Singleton: long-lived, thread-safe cache
services.AddSingleton<IMetricsCollector, InMemoryMetrics>();

var provider = services.BuildServiceProvider();

// Creating a scope simulates an incoming HTTP request
using (var scope = provider.CreateScope())
{
    var repo1 = scope.ServiceProvider.GetRequiredService<IOrderRepository>();
    var repo2 = scope.ServiceProvider.GetRequiredService<IOrderRepository>();
    Console.WriteLine(object.ReferenceEquals(repo1, repo2)); // True! Same scope shares instance
}
```

The scoped repository is shared within the scope and disposed when the scope ends.

## Go deeper

The .NET DI container includes built-in scope validation. In development environments (`app.Environment.IsDevelopment()`), the container automatically validates dependencies on startup. If a Singleton service attempts to inject a Scoped service, the container throws an `InvalidOperationException` immediately upon launch, catching captive dependencies before code reaches production!

## Watch out

- Never inject a Scoped service (like DbContext) into a Singleton; this causes captive dependency concurrency faults.
- Ensure Singleton services are completely thread-safe, as they are accessed concurrently by multiple HTTP threads.

## Remember

- Transient services are created new every single time they are requested.
- Scoped services are created once per HTTP request; standard for database contexts.
- Singleton services live for the entire application lifecycle and must be thread-safe.
