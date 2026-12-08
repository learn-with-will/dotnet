---
slug: minimal-apis-and-routing
title: "Minimal APIs, routing and binding"
topic: aspnet-core-apis
kind: task
summary: "Build HTTP endpoints with ASP.NET Core Minimal APIs, group routes with MapGroup, bind parameters, and enable .NET 10 AddValidation()."
goal: "Create ASP.NET Core Minimal API routes with parameter binding, MapGroup organization, and built-in .NET 10 AddValidation()."
requires: [logging-and-httpclient]
aliases: [minimal-api-fundamentals, route-parameters-and-model-binding]
api: ["MapGet / MapPost", "MapGroup", "AddValidation()"]
tags: [aspnet-core, minimal-apis, routing, web]
related: [typed-results-and-middleware, openapi-and-metadata]
---
## Why you need it

> **Key idea:** **Minimal APIs** let you map HTTP routes directly to concise lambdas with automatic JSON binding, DI injection, and **.NET 10 built-in validation**.

Corner Café wants an HTTP API so mobile apps and kitchen tablets can fetch drinks (`GET /api/drinks`) and submit orders (`POST /api/drinks`). Minimal APIs remove controller ceremony while keeping full ASP.NET Core speed.

## Routing, parameter binding, and `.NET 10` validation

> **Minimal API:** ASP.NET Core's lightweight style for defining HTTP endpoints directly on `WebApplication` or `MapGroup` using route lambdas.

ASP.NET Core infers where each parameter comes from automatically:

| Parameter in handler | Bound from | Example |
|---|---|---|
| `int id` matching `{id:int}` | URL route segment | `GET /api/drinks/2` |
| `decimal? maxPrice` | Query string | `GET /api/drinks?maxPrice=4.50` |
| `CreateDrinkDto dto` | JSON request body | `POST /api/drinks` |
| `MenuStore store` / `CancellationToken ct` | Dependency Injection / Request abort | Injected automatically |

Since **.NET 10**, calling `builder.Services.AddValidation();` validates DataAnnotations (`[Required]`, `[Range]`) on Minimal API request DTOs automatically and returns a `400 Bad Request` problem response before your handler even runs!

```csharp
// Program.cs
using System.ComponentModel.DataAnnotations;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddValidation();
builder.Services.AddSingleton<MenuStore>();

var app = builder.Build();
var api = app.MapGroup("/api/drinks");

api.MapGet("/", (MenuStore store, decimal? maxPrice) => store.List(maxPrice));
api.MapGet("/{id:int}", (int id, MenuStore store) => store.Find(id));
api.MapPost("/", (CreateDrinkDto dto, MenuStore store) => store.Add(dto.Name, dto.Price));

app.Run();
```

```csharp
// Models.cs
public record Drink(int Id, string Name, decimal Price);
public record CreateDrinkDto([Required, MinLength(2)] string Name, [Range(0.5, 100)] decimal Price);

public sealed class MenuStore
{
    private readonly List<Drink> _items = [new(1, "Espresso", 3.00m), new(2, "Oat Latte", 4.75m)];
    public IEnumerable<Drink> List(decimal? max) => max is null ? _items : _items.Where(d => d.Price <= max);
    public Drink? Find(int id) => _items.FirstOrDefault(d => d.Id == id);
    public Drink Add(string name, decimal price) { var d = new Drink(_items.Count + 1, name, price); _items.Add(d); return d; }
}
```

> **You might think:** Using Minimal APIs replaces ASP.NET Core MVC Controllers completely.
>
> **Actually:** Both Minimal APIs and Controllers run on the same ASP.NET Core router and DI engine. Minimal APIs shine for crisp HTTP JSON APIs, while Controllers suit large MVC/filter architectures.

## Try it

**Step 1.** Scaffold `dotnet new web -o CafeApi` and replace `Program.cs` with the two files above.

**Step 2.** Run `dotnet run` and test `GET /api/drinks?maxPrice=4.00` plus an invalid `POST /api/drinks` with `{"name":"","price":-1}`—confirm .NET 10 returns HTTP `400` validation errors automatically.

## Common mistakes

- **Accepting a `[FromBody]` DTO on a `GET` endpoint.** `GET` requests do not carry a request body; bind `GET` inputs from route segments or query parameters.
- **Forgetting route constraints (`{id:int}`).** Without `:int`, `/api/drinks/abc` enters your handler and fails binding with `400` instead of cleanly skipping non-matching routes (`404`).
- **Omitting `AddValidation()` when relying on `[Required]` or `[Range]`.** DataAnnotations on Minimal API parameters are only enforced automatically when `builder.Services.AddValidation()` is registered.

## Recap

- `WebApplication.CreateBuilder(args)` sets up DI, configuration, logging, and Kestrel in a few lines.
- Use `app.MapGroup("/api/drinks")` to share route prefixes and endpoint filters cleanly.
- Minimal APIs bind route parameters, query values, JSON bodies, DI services, and `CancellationToken` by convention.
- Register `builder.Services.AddValidation()` (.NET 10+) to reject invalid DTOs with standard `400` responses automatically.

**You now know how Minimal APIs route and bind requests.** Next, lesson 17.2 returns strongly typed HTTP responses with `TypedResults`, handles errors with `ProblemDetails`, and orders middleware.
