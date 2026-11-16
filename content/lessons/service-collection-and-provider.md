---
slug: service-collection-and-provider
title: "Dependency Injection and Service Registration"
topic: files-and-di
kind: pattern
summary: "Register application dependencies in IServiceCollection and resolve them automatically via constructor injection."
tags:
  - di
  - inversion-of-control
  - service-provider
  - constructors
related:
  - service-lifetimes-transient-scoped-singleton
  - configuration-providers-and-appsettings
  - options-pattern-and-binding
---

> **In one line:** Register interface mappings in IServiceCollection, and let the IServiceProvider resolve dependencies via constructors.

## The idea

**Dependency Injection (DI)** is a design pattern that implements Inversion of Control. Rather than having a class construct its own dependencies using `new`, dependencies are supplied ("injected") into the class from the outsideâ€”almost always through **constructor injection**.

The .NET DI architecture revolves around two linked contracts:
1. **`IServiceCollection`**: The registry where you register type mappings and their lifetimes (e.g. "Whenever someone asks for `IEmailSender`, provide a `SmtpEmailSender` with Scoped lifetime").
2. **`IServiceProvider`**: The factory container constructed from the collection (`BuildServiceProvider()`). It inspects constructors, recursively resolves dependencies, instantiates classes, and manages disposal.

| Component | Responsibility | Phase |
|---|---|---|
| `IServiceCollection` | Register service contracts and implementations | Application startup |
| `IServiceProvider` | Resolve and instantiate object graphs | Runtime execution |
| **Constructor Injection** | Classes declare needed interfaces in constructors | Class design |

> **Tip:** Do not use the **Service Locator** anti-pattern (passing `IServiceProvider` directly into classes to manually call `GetService`). Always declare explicit dependencies in your class constructor.

## See it

Declare the service contracts and implementations:

```csharp
public interface IEmailService { void Send(string to, string body); }
public class SmtpEmailService : IEmailService
{
    public void Send(string to, string body) => Console.WriteLine($"Email to {to}: {body}");
}

public class OrderService(IEmailService emailService)
{
    public void PlaceOrder(string orderId) =>
        emailService.Send("user@domain.com", $"Order {orderId} confirmed.");
}
```

Register in the container and resolve dependencies automatically:

```csharp
var services = new ServiceCollection();
services.AddTransient<IEmailService, SmtpEmailService>();
services.AddTransient<OrderService>();

var provider = services.BuildServiceProvider();
var orderService = provider.GetRequiredService<OrderService>();
orderService.PlaceOrder("ORD-101");
```

## Go deeper

C# primary constructors make constructor injection exceptionally clean:
`public class OrderService(IEmailService emailService, ILogger<OrderService> logger)`. The parameters are declared directly in the class header and are immediately accessible to all methods in the class without manual private field assignment boilerplate.

Building cloud-native microservices requires robust filesystem interactions, efficient JSON serialization, and modular dependency injection. By binding hierarchical configuration settings to strongly-typed options and managing service lifespans through dedicated DI containers, applications remain easily configurable across heterogeneous hosting environments.

## Watch out

- Calling GetRequiredService throws an InvalidOperationException if the service was not registered; GetService returns null.
- Avoid circular dependencies (Class A requires B, and B requires A); the DI container detects this and throws an error on resolution.

## Remember

- Register dependencies in IServiceCollection during startup.
- The container resolves object graphs automatically through constructor injection.
- Declare dependencies explicitly in constructors rather than using the service provider directly.
