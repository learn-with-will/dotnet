---
slug: configuration-and-options
title: "Configuration and the Options pattern"
topic: di-and-config
kind: task
summary: "Layer JSON, environment variables, and CLI configuration, bind strongly typed settings with Options, and validate settings on startup."
goal: "Load layered configuration in .NET, bind sections into typed Options classes, and catch invalid config at startup with DataAnnotations."
requires: [dependency-injection-guide]
aliases: [configuration-providers-and-appsettings, options-pattern-and-binding]
api: ["IConfiguration", "IOptions<T>", "ValidateOnStart()"]
tags: [configuration, options, appsettings, validation]
related: [dependency-injection-guide, logging-and-httpclient]
---
## Why you need it

> **Key idea:** Keep secrets and environment settings out of C# code with **layered `IConfiguration`**, and bind them into validated **Options classes**.

Corner Café runs locally with a test tax rate and in production with a live store name and tax rate. Hardcoding strings or calling `builder.Configuration["Cafe:TaxRate"]` everywhere spreads typos and skips validation until a customer hits checkout.

## Configuration providers and layering

`WebApplication.CreateBuilder(args)` (and `Host.CreateApplicationBuilder(args)`) automatically loads configuration from lowest to highest precedence—later sources override earlier ones:

1. `appsettings.json`
2. `appsettings.{Environment}.json` (such as `appsettings.Development.json`)
3. User Secrets (Development only, outside your Git folder)
4. Environment variables (`Cafe__TaxRate=0.09` using double underscores `__`)
5. Command-line arguments (`--Cafe:TaxRate=0.09`)

```json
{
  "Cafe": {
    "Name": "Corner Café",
    "TaxRate": 0.08
  }
}
```

## Binding and validating with the Options pattern

> **Options pattern:** binding a named configuration section into a strongly typed C# settings class and injecting it via `IOptions<T>`.

Combine `.BindConfiguration("Cafe")`, `.ValidateDataAnnotations()`, and `.ValidateOnStart()` so broken settings fail immediately when the app boots rather than hours later on a live order:

```csharp
// Program.cs
using System.ComponentModel.DataAnnotations;
using Microsoft.Extensions.Options;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOptions<CafeOptions>()
    .BindConfiguration("Cafe")
    .ValidateDataAnnotations()
    .ValidateOnStart();

using var app = builder.Build();
var opts = app.Services.GetRequiredService<IOptions<CafeOptions>>().Value;
Console.WriteLine($"Loaded options: {opts.Name}, Tax={opts.TaxRate}");

public sealed class CafeOptions
{
    [Required] public string Name { get; set; } = "";
    [Range(0, 0.5)] public decimal TaxRate { get; set; }
}
```

**Result:**

```text
Loaded options: Corner Café, Tax=0.08
```

| Interface | Lifetime & Reloading | When to use |
|---|---|---|
| `IOptions<T>` | Singleton, read once at startup | Most settings that stay fixed while running |
| `IOptionsSnapshot<T>` | Scoped, reloads per request on file change | Settings edited live in `appsettings.json` |
| `IOptionsMonitor<T>` | Singleton with `CurrentValue` + `OnChange` | Long-running background services |

> **You might think:** Using `IOptionsSnapshot<T>` inside a `Singleton` service gives live config reloads.
>
> **Actually:** `IOptionsSnapshot<T>` is **Scoped**, so injecting it into a `Singleton` is a captive dependency error! Use `IOptionsMonitor<T>` inside singletons.

## Try it

**Step 1.** Create `CafeConfigApp` with `dotnet new web -o CafeConfigApp`, add the `"Cafe"` section above to `appsettings.json`, and paste `Program.cs` above.

**Step 2.** Run `dotnet run` and confirm `Loaded options: Corner Café, Tax=0.08` prints. Then set `"TaxRate": 5.0` in `appsettings.json`, re-run, and see `OptionsValidationException` fire at startup!

## Common mistakes

- **Putting API keys or database passwords in `appsettings.json` committed to Git.** Use `dotnet user-secrets` locally and environment variables or a secret vault in production.
- **Using single `_` in environment variable names on Linux.** Nested keys require double underscore `Cafe__TaxRate`, not `Cafe_TaxRate`.
- **Omitting `.ValidateOnStart()`.** Without `.ValidateOnStart()`, validation only runs the first time a service reads `.Value`.

## Recap

- .NET layers `appsettings.json`, environment-specific JSON, User Secrets, environment variables (`__`), and CLI arguments in order.
- Bind sections to plain C# classes with `AddOptions<T>().BindConfiguration(...)` rather than reading raw string keys everywhere.
- Chain `.ValidateDataAnnotations().ValidateOnStart()` so misconfigured deployments fail fast on boot.
- Choose `IOptions<T>` for static settings, `IOptionsSnapshot<T>` for per-request reloads, and `IOptionsMonitor<T>` for singletons.

**You now know how to configure and validate .NET settings.** Next, lesson 16.3 writes structured logs with `ILogger` and makes safe outbound HTTP calls with `IHttpClientFactory`.
