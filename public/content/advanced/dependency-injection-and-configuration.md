---
id: lesson-20
slug: dependency-injection-and-configuration
title: "Dependency Injection and Configuration"
level: advanced
order: 20
duration: 22
tags:
  - dependency-injection
  - service-lifetimes
  - configuration
  - options-pattern
  - ioc
summary: "Wiring applications together the modern .NET way: dependency injection and the built-in container, the transient/scoped/singleton service lifetimes, layered configuration from appsettings.json and environment variables, and binding settings with the options pattern."
---

# Learning Objectives

By the end of this lesson you will be able to:

- Explain **dependency injection (DI)** and **constructor injection**.
- Register and resolve services with the built-in **DI container**.
- Choose the right **service lifetime**: **transient**, **scoped**, or **singleton**.
- Read settings via layered **configuration** and bind them with the **options pattern**.

# Why It Matters

Real apps are graphs of collaborating objects — a controller needs a service, which needs a repository,
which needs a database connection. **Dependency injection** wires those together for you, keeping code
loosely coupled and testable (recall the interfaces lesson). It's built into .NET and is the backbone of
ASP.NET Core. **Configuration** then lets the same code run in dev, test, and production with different
settings.

# Concept Explanation

### The problem: tight coupling

If a class `new`s up its own dependencies, it's welded to concrete types and hard to test:

```csharp
public class OrderService
{
    private readonly EmailNotifier _notifier = new();   // tightly coupled ❌
}
```

### Dependency injection

**DI** flips this: a class **declares** what it needs (usually via constructor parameters) and something
else **provides** it. This is **inversion of control** — the class no longer creates its dependencies:

```csharp
public class OrderService(INotifier notifier)   // asks for the interface ✅
{
    public void Place() => notifier.Send("Order placed");
}
```

Now you can pass a real notifier in production and a fake one in tests, with no change to `OrderService`.

### The built-in container

.NET includes a DI **container** (`Microsoft.Extensions.DependencyInjection`). You **register** services,
then it **resolves** them (constructing the whole graph). In ASP.NET Core this is built into
`WebApplication`; standalone you can build one yourself:

```csharp
using Microsoft.Extensions.DependencyInjection;

var services = new ServiceCollection();
services.AddSingleton<INotifier, EmailNotifier>();  // map interface → implementation
services.AddTransient<OrderService>();

using var provider = services.BuildServiceProvider();
var orders = provider.GetRequiredService<OrderService>();  // notifier injected for you
orders.Place();
```

### Service lifetimes

When you register a service, you choose how long an instance lives:

- **Transient** (`AddTransient`) — a **new** instance **every time** it's requested. Good for
  lightweight, stateless services.
- **Scoped** (`AddScoped`) — **one instance per scope**. In a web app, a scope is one **HTTP request**,
  so all code handling that request shares the instance (e.g. a DbContext).
- **Singleton** (`AddSingleton`) — **one instance for the whole app's lifetime**, shared by everyone.

Choosing correctly matters: a **captive dependency** — injecting a **scoped** (or transient) service
into a **singleton** — accidentally extends its lifetime and can cause bugs. Don't inject shorter-lived
services into longer-lived ones.

### Configuration

Settings come from **layered sources** — typically `appsettings.json`, then
`appsettings.{Environment}.json`, then **environment variables**, each overriding the last. `IConfiguration`
reads them:

```json
{
  "Greeting": { "Message": "Hello", "Times": 3 }
}
```

```csharp
string message = config["Greeting:Message"];         // "Hello"
int times = config.GetValue<int>("Greeting:Times");  // 3
```

### The options pattern

Rather than reading loose keys, bind a **section** to a strongly-typed class — the **options pattern**:

```csharp
public class GreetingOptions
{
    public string Message { get; set; } = "";
    public int Times { get; set; }
}

services.Configure<GreetingOptions>(config.GetSection("Greeting"));

// Inject IOptions<GreetingOptions> and read .Value:
public class Greeter(IOptions<GreetingOptions> options)
{
    public void Run()
    {
        for (int i = 0; i < options.Value.Times; i++)
            Console.WriteLine(options.Value.Message);
    }
}
```

# Key Terminology

- **Dependency injection (DI)** — supplying a class's dependencies from outside rather than creating them.
- **Inversion of control (IoC)** — the framework, not your class, controls creating/wiring objects.
- **Constructor injection** — receiving dependencies as constructor parameters.
- **DI container / service provider** — registers and resolves services (and their graphs).
- **Lifetime** — **transient** (new each time), **scoped** (per scope/request), **singleton** (one per app).
- **Captive dependency** — a longer-lived service holding a shorter-lived one (a bug).
- **Configuration** — layered settings (`appsettings.json`, env vars) read via `IConfiguration`.
- **Options pattern** — binding a config section to a typed class via `IOptions<T>`.

# Options and Trade-offs

| Register as | Meaning | Use for | Watch out |
| ----------- | ------- | ------- | --------- |
| **Transient** | new each resolve | lightweight, stateless helpers | may create many instances |
| **Scoped** | one per request/scope | per-request state, DbContext | don't resolve from a singleton |
| **Singleton** | one per app | caches, config, stateless shared services | must be thread-safe; no captive scoped deps |

# Worked Example

Register services and configuration, then let the container build the graph:

```csharp
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Options;

var config = new ConfigurationBuilder()
    .AddInMemoryCollection(new Dictionary<string, string?>
    {
        ["Greeting:Message"] = "Welcome to .NET",
        ["Greeting:Times"]   = "2",
    })
    .Build();

var services = new ServiceCollection();
services.Configure<GreetingOptions>(config.GetSection("Greeting"));
services.AddSingleton<Greeter>();

using var provider = services.BuildServiceProvider();
provider.GetRequiredService<Greeter>().Run();
// Welcome to .NET
// Welcome to .NET

public class GreetingOptions { public string Message { get; set; } = ""; public int Times { get; set; } }
public class Greeter(IOptions<GreetingOptions> options)
{
    public void Run()
    {
        for (int i = 0; i < options.Value.Times; i++)
            Console.WriteLine(options.Value.Message);
    }
}
```

`Greeter` never reads config keys or constructs anything — it just declares it needs
`IOptions<GreetingOptions>`, and the container supplies it. Change the settings and behavior changes with
no code edits.

# Real World Analogy

DI is like **hiring through an agency**. Instead of a manager personally recruiting, training, and
scheduling every specialist (creating dependencies), they simply state the roles they need; the agency
(the container) supplies qualified people (services) with the right contracts (interfaces). Lifetimes are
the contract type: a **temp per task** (transient), a **contractor for the project** (scoped), or a
**permanent hire** (singleton).

# Examples

## Example 1 — Basic: swap implementations by registration

Registering `AddSingleton<INotifier, EmailNotifier>()` vs `SmsNotifier` changes the whole app's behavior
in one line, with no change to consumers.

**Why this works:** consumers depend on `INotifier`; the container decides the concrete type.

## Example 2 — Real-world: per-request DbContext

ASP.NET Core registers `DbContext` as **scoped**, so each HTTP request gets its own — shared across that
request's code but isolated from other requests.

**Why this works:** scoped lifetime matches the request boundary, avoiding cross-request state bleed.

## Example 3 — Pitfall: captive dependency

Injecting a **scoped** repository into a **singleton** service keeps that one repository alive forever,
shared across all requests — often causing stale data or concurrency bugs.

**Why this bites:** the singleton captures the scoped instance beyond its intended lifetime. Match
lifetimes, or resolve the scoped service per use.

# Common Mistakes

- **`new`-ing dependencies** inside a class instead of injecting them (tight coupling, hard to test).
- **Captive dependencies** — injecting scoped/transient services into singletons.
- **Making everything a singleton** — shared mutable singletons must be thread-safe.
- **Scattering `config["..."]` calls** instead of binding typed **options**.

# Best Practices

- Depend on **interfaces**; inject them via the **constructor**.
- Pick the **narrowest correct lifetime**; never capture shorter-lived services in longer-lived ones.
- Use the **options pattern** for grouped settings; keep secrets out of source (env vars/user-secrets).
- Let the **container** build object graphs; call `GetRequiredService<T>` at the composition root only.

# Summary

- **Dependency injection** supplies a class's dependencies from outside (constructor injection), enabling
  loose coupling and testability.
- The built-in **container** registers and resolves services and their graphs.
- **Lifetimes** — **transient** (new each time), **scoped** (per request), **singleton** (per app) —
  must be chosen carefully; avoid **captive dependencies**.
- **Configuration** is layered (`appsettings.json` → env vars); bind sections with the **options pattern**.

# Flash Cards

Q: What is dependency injection?
A: A pattern where a class receives its dependencies from outside (typically via constructor parameters) instead of creating them itself, enabling loose coupling and testing.

Q: What are the three service lifetimes in .NET DI?
A: Transient (a new instance each time it's requested), Scoped (one per scope/HTTP request), and Singleton (one instance for the whole application).

Q: What is a captive dependency, and why is it a problem?
A: Injecting a shorter-lived service (scoped/transient) into a longer-lived one (singleton). The singleton "captures" it beyond its intended lifetime, causing stale state or concurrency bugs.

Q: How is configuration layered in a typical .NET app?
A: Sources are applied in order — e.g., appsettings.json, then appsettings.{Environment}.json, then environment variables — with later sources overriding earlier ones.

Q: What is the options pattern?
A: Binding a configuration section to a strongly-typed class and injecting it via IOptions<T>, instead of reading loose string keys.

Q: Which lifetime does ASP.NET Core typically use for a DbContext, and why?
A: Scoped — one per HTTP request — so all code handling a request shares one context while requests stay isolated from each other.

# Exercises

### Easy
Register an `ILogger`-style interface with a `ConsoleLogger` implementation in a `ServiceCollection`,
resolve a class that depends on it, and log a message.

### Medium
Create a `GreetingOptions` class, bind it from an in-memory or `appsettings.json` configuration, and
inject `IOptions<GreetingOptions>` into a service that prints the message N times.

### Challenging
Demonstrate lifetimes: register a service that stores a `Guid` created in its constructor as transient,
scoped, and singleton (three registrations/keys or three runs). Resolve each twice and print the Guids to
show which lifetime yields the same instance. Explain the results.

# Further Reading

- .NET — *Dependency injection*: <https://learn.microsoft.com/dotnet/core/extensions/dependency-injection>
- .NET — *Dependency injection guidelines*: <https://learn.microsoft.com/dotnet/core/extensions/dependency-injection-guidelines>
- .NET — *Service lifetimes*: <https://learn.microsoft.com/dotnet/core/extensions/dependency-injection#service-lifetimes>
- .NET — *Configuration*: <https://learn.microsoft.com/dotnet/core/extensions/configuration>
- .NET — *Options pattern*: <https://learn.microsoft.com/dotnet/core/extensions/options>
