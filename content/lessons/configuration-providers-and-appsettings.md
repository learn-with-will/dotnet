---
slug: configuration-providers-and-appsettings
title: "Configuration Providers and AppSettings"
topic: files-and-di
kind: api
summary: "Aggregate application settings hierarchically from appsettings.json, environment variables, and user secrets."
tags:
  - configuration
  - appsettings
  - environment-variables
  - iconfiguration
related:
  - service-lifetimes-transient-scoped-singleton
  - service-collection-and-provider
  - options-pattern-and-binding
---

> **In one line:** The .NET configuration system aggregates settings hierarchically from JSON files, environment variables, and CLI flags.

## The idea

Modern cloud-native applications must run across different environments (Development, Staging, Production) without changing source code.

.NET includes an extensible **Configuration System** accessible through **`IConfiguration`**. Configuration is structured as a hierarchical key-value dictionary aggregated from multiple **configuration providers** in order of precedence:

1. `appsettings.json` (Base settings shared everywhere)
2. `appsettings.{Environment}.json` (Environment-specific overrides, e.g. `appsettings.Production.json`)
3. User Secrets (In Development mode only; keeps passwords out of git)
4. **Environment Variables** (Overrides file settings in Docker and Kubernetes)
5. Command-line arguments (Highest priority overrides passed at runtime)

| Source | Precedence Order | Best For |
|---|---|---|
| `appsettings.json` | Lowest (Baseline) | Default timeouts, logging levels |
| `appsettings.Production.json` | Medium override | Production server endpoints |
| **Environment Variables** | High override | Database credentials, API tokens in Docker |
| **Command-Line Arguments** | Highest (Wins) | Quick runtime flag overrides (`--port 8080`) |

> **Tip:** In environment variables, use **double underscores (`__`)** to represent hierarchical nested JSON keys (e.g. `Database__ConnectionString` overrides `{"Database": {"ConnectionString": "..."}}`).

## See it

Read nested configuration values using `IConfiguration`:

```csharp
using Microsoft.Extensions.Configuration;

// Simulated in-memory configuration builder
var config = new ConfigurationBuilder()
    .AddInMemoryCollection(new Dictionary<string, string?>
    {
        ["ApplicationName"] = "PaymentService",
        ["Database:TimeoutSeconds"] = "30",
        ["Database:Server"] = "sql-cluster.internal"
    })
    .Build();

// Read root string key
string appName = config["ApplicationName"]!;

// Read nested key using colon (:) notation
string server = config["Database:Server"]!;

// Read typed values with GetValue<T>
int timeout = config.GetValue<int>("Database:TimeoutSeconds");

Console.WriteLine($"App: {appName}, DB: {server}, Timeout: {timeout}s");
```

The colon (`:`) navigates nested JSON sections.

## Go deeper

In ASP.NET Core applications built with `WebApplication.CreateBuilder(args)`, this entire multi-provider configuration pipeline is configured automatically. The builder detects `ASPNETCORE_ENVIRONMENT` (or `DOTNET_ENVIRONMENT`) and loads the corresponding environment-specific JSON files, environment variables, and command-line arguments without manual code.

Building cloud-native microservices requires robust filesystem interactions, efficient JSON serialization, and modular dependency injection. By binding hierarchical configuration settings to strongly-typed options and managing service lifespans through dedicated DI containers, applications remain easily configurable across heterogeneous hosting environments.

## Watch out

- Never store sensitive passwords, API keys, or certificates in appsettings.json committed to version control.
- Use double underscores (__) instead of colons in environment variables for Linux and container compatibility.

## Remember

- IConfiguration aggregates settings hierarchically from multiple sources.
- Later providers (environment variables, CLI flags) override earlier ones (JSON files).
- Use colons (:) in C# and double underscores (__) in environment variables for nested keys.
