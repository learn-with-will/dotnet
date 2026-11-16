---
slug: options-pattern-and-binding
title: "The Strongly-Typed Options Pattern"
topic: files-and-di
kind: pattern
summary: "Bind configuration sections into strongly-typed classes and access them through IOptions<T> and IOptionsSnapshot<T>."
tags:
  - options-pattern
  - ioptions
  - configuration
  - strongly-typed
related:
  - service-lifetimes-transient-scoped-singleton
  - service-collection-and-provider
  - configuration-providers-and-appsettings
---

> **In one line:** The Options pattern binds hierarchical configuration sections into strongly-typed classes injected via IOptions<T>.

## The idea

While reading configuration using raw string keys like `config["Database:Server"]` works, it is brittle:
- Typographical errors in string keys fail silently at runtime.
- There is no compile-time type validation or IntelliSense.
- It violates the Dependency Inversion Principle by passing the entire configuration dictionary to classes that only need three settings.

The **Options Pattern** solves this by binding configuration sections directly into **strongly-typed C# classes**. You then inject **`IOptions<T>`** into dependent services.

| Interface | Service Lifetime | Reloads on File Change? |
|---|---|---|
| **`IOptions<T>`** | Singleton | No (reads configuration once on startup) |
| **`IOptionsSnapshot<T>`** | Scoped | **Yes** (re-reads configuration per HTTP request) |
| **`IOptionsMonitor<T>`** | Singleton | **Yes** (real-time notification on settings update) |

> **Tip:** Use `IOptionsSnapshot<T>` in ASP.NET Core web services to allow updating settings in `appsettings.json` without restarting the application!

## See it

Declare strongly-typed settings and dependent service:

```csharp
public class SmtpSettings
{
    public string Host { get; set; } = "";
    public int Port { get; set; } = 25;
}

public class EmailClient(IOptions<SmtpSettings> options)
{
    private readonly SmtpSettings _settings = options.Value;
    public void Connect() =>
        Console.WriteLine($"Connecting to {_settings.Host}:{_settings.Port}");
}
```

Register and bind settings in the container:

```csharp
var services = new ServiceCollection();
services.Configure<SmtpSettings>(settings => {
    settings.Host = "smtp.sendgrid.net";
    settings.Port = 587;
});
services.AddTransient<EmailClient>();

var provider = services.BuildServiceProvider();
provider.GetRequiredService<EmailClient>().Connect();
```

## Go deeper

You can add automated validation to options classes using data annotations (`[Required]`, `[Range(1, 65535)]`) by calling `services.AddOptions<SmtpSettings>().Bind(config.GetSection("Smtp")).ValidateDataAnnotations().ValidateOnStart();`. With `ValidateOnStart()`, if an administrator provides an invalid configuration value, the app crashes immediately on boot with a clear error rather than failing hours later in production!

Building cloud-native microservices requires robust filesystem interactions, efficient JSON serialization, and modular dependency injection. By binding hierarchical configuration settings to strongly-typed options and managing service lifespans through dedicated DI containers, applications remain easily configurable across heterogeneous hosting environments.

## Watch out

- Remember to access the typed settings object through the .Value property of IOptions<T>.
- IOptionsSnapshot<T> cannot be injected into Singleton services; use IOptionsMonitor<T> for singletons.

## Remember

- The Options pattern binds raw configuration sections into strongly-typed C# classes.
- Services inject IOptions<T> to access configuration safely without string keys.
- Use ValidateOnStart() to catch invalid configuration settings during application startup.
