---
slug: capstone-complete-aspnet-service
title: "Capstone: Building and Shipping a .NET Service"
topic: testing-and-deployment
kind: pattern
summary: "Tie together minimal APIs, EF Core, dependency injection, configuration, unit tests, and publishing."
tags:
  - capstone
  - architecture
  - full-stack
  - best-practices
related:
  - containerizing-dotnet-apps
  - minimal-api-fundamentals
  - efcore-dbcontext-and-dbset
---

> **In one line:** Combine minimal APIs, EF Core, dependency injection, configuration, and automated tests into a production service.

## The idea

Throughout this course, you have mastered the foundational pillars of modern .NET and C#:
- Object-oriented modeling with records and immutable structs.
- Declarative data transformation with LINQ and pattern matching.
- Robust error resilience with structured exceptions and `IDisposable`.
- High-throughput asynchronous pipelines with `async`/`await` and cancellation.
- Clean architectural boundaries using dependency injection and the options pattern.
- High-performance HTTP endpoints using ASP.NET Core Minimal APIs and EF Core.
- Automated testing with xUnit and production publishing.

In this capstone, observe how all of these independent capabilities seamlessly integrate into a unified, maintainable, production-ready cloud microservice.

| Layer | Technology | Responsibility |
|---|---|---|
| **API Endpoints** | ASP.NET Core Minimal APIs | Routing, HTTP verbs, parameter binding |
| **Data Access** | EF Core + DbContext | Database querying, migrations, change tracking |
| **Dependency Injection** | `IServiceCollection` | Loose coupling, lifetime management |
| **Configuration** | `IConfiguration` / Options | Environment-specific settings |
| **Testing** | xUnit + Fakes | Automated regression prevention |
| **Deployment** | Docker / Native AOT | Portable cloud container publishing |

> **Tip:** Clean architecture keeps domain models and business logic independent of external UI or database technologies.

## See it

Configure Minimal API endpoints with cancellation support:

```csharp
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<AppDbContext>(opt => opt.UseSqlite("Data Source=app.db"));

var app = builder.Build();

app.MapGet("/api/items", async (AppDbContext db, CancellationToken ct) =>
    TypedResults.Ok(await db.Items.AsNoTracking().ToListAsync(ct)));

app.MapPost("/api/items", async (ItemDto dto, AppDbContext db, CancellationToken ct) =>
{
    var item = new Item { Title = dto.Title };
    db.Items.Add(item);
    await db.SaveChangesAsync(ct);
    return TypedResults.Created($"/api/items/{item.Id}", item);
});

app.Run();
```

Declare the entity models and DbContext configuration:

```csharp
public class Item { public int Id { get; set; } public string Title { get; set; } = ""; }
public record ItemDto(string Title);
public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Item> Items => Set<Item>();
}
```

## Go deeper

From here, your .NET journey expands into advanced domains: real-time bidirectional web communication with **SignalR**, distributed caching with **Redis**, high-performance messaging with **Apache Kafka**, cloud-native telemetry with **OpenTelemetry**, and cross-platform native client apps with **.NET MAUI** or **Blazor**. The exact same C# language skills and BCL knowledge apply everywhere.

## Watch out

- Do not bypass dependency injection by instantiating database contexts manually with new.
- Always pass CancellationToken through to all asynchronous database and HTTP calls.

## Remember

- Modern .NET unifies language, runtime, APIs, and data access into a cohesive ecosystem.
- Minimal APIs and EF Core deliver exceptional performance with minimal boilerplate.
- You are now equipped to build, test, containerize, and ship enterprise-grade .NET applications.
