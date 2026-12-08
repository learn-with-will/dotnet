---
slug: project-cafe-web-api
title: "Project: Corner Café Web API"
topic: publishing-and-shipping
kind: build
summary: "Build and publish a complete Corner Café Minimal API backed by EF Core SQLite, .NET 10 AddValidation, TypedResults, and ProblemDetails."
goal: "Build, test via HTTP, and publish an end-to-end ASP.NET Core 10 Minimal API backed by EF Core SQLite."
requires: [containerizing-dotnet]
aliases: [capstone-complete-aspnet-service]
api: ["WebApplication", "DbContext", "TypedResults"]
tags: [capstone, aspnet-core, ef-core, project]
related: [minimal-apis-and-routing, efcore-models-and-dbcontext]
---
## What you'll build

> **Key idea:** Combine **Minimal APIs**, **.NET 10 `AddValidation()`**, **`TypedResults`**, **`ProblemDetails`**, and **EF Core SQLite** into one deployable Corner Café backend.

An ASP.NET Core 10 service `CornerCafeApi` that stores café drinks in SQLite and serves clean, validated JSON endpoints:

```text
POST /api/drinks -> 201
GET /api/drinks -> [{"id":1,"name":"Oat Latte","price":4.75}]
```

- `AddValidation()` and `AddProblemDetails()` validate incoming JSON DTOs and format unhandled failures cleanly.
- `CafeDb` persists `DrinkItem` entities in SQLite with explicit `HasPrecision(10, 2)` decimal mapping.
- Endpoints use `AsNoTracking()`, `TypedResults`, and `CancellationToken` end to end.

## Steps

**Step 1. Scaffold the project and add EF Core SQLite.** Run:

```bash
dotnet new web -o CornerCafeApi
cd CornerCafeApi
dotnet add package Microsoft.EntityFrameworkCore.Sqlite -v 10.0.*
```

**Step 2. Create `Models.cs` with the DTO, entity, and `CafeDb` context.** Add `[Required, MinLength(2)]` and `[Range(0.5, 100)]` on `CreateDrink`, and configure `.HasPrecision(10, 2)` in `OnModelCreating`.

**Step 3. Wire DI, middleware, and endpoints in `Program.cs`.** Register `AddValidation()`, `AddProblemDetails()`, and `AddDbContext<CafeDb>(o => o.UseSqlite("Data Source=cornercafe.db"))`. Map `GET /api/drinks` (with `AsNoTracking()` + `CancellationToken`) and `POST /api/drinks` returning `TypedResults.Created(...)`.

**Step 4. Run and publish.** Start the API with `dotnet run`, exercise `POST` and `GET`, and verify production output with `dotnet publish -c Release -o ./pub`.

## Check your work

1. Run `dotnet run` inside `CornerCafeApi`.
2. Send `POST /api/drinks` with `{"name":"Oat Latte","price":4.75}` and confirm HTTP `201 Created` returns.
3. Send `POST /api/drinks` with `{"name":"","price":-1}` and confirm HTTP `400 Bad Request` returns with `ProblemDetails` validation errors.
4. Send `GET /api/drinks` and confirm `Oat Latte` persists from SQLite.
5. Run `dotnet publish -c Release -o ./pub` and confirm `CornerCafeApi.dll` builds with zero errors.

## Solution

```csharp
// Program.cs
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddValidation();
builder.Services.AddProblemDetails();
builder.Services.AddDbContext<CafeDb>(o => o.UseSqlite("Data Source=cornercafe.db"));

var app = builder.Build();
app.UseExceptionHandler();
using (var scope = app.Services.CreateScope())
    await scope.ServiceProvider.GetRequiredService<CafeDb>().Database.EnsureCreatedAsync();

var drinks = app.MapGroup("/api/drinks");
drinks.MapGet("/", async (CafeDb db, CancellationToken ct) =>
    TypedResults.Ok(await db.Drinks.AsNoTracking().OrderBy(d => d.Name).ToListAsync(ct)));
drinks.MapPost("/", async Task<Created<DrinkItem>> (CreateDrink dto, CafeDb db, CancellationToken ct) =>
{
    var item = new DrinkItem { Name = dto.Name, Price = dto.Price };
    db.Drinks.Add(item);
    await db.SaveChangesAsync(ct);
    return TypedResults.Created($"/api/drinks/{item.Id}", item);
});
app.Run();
```

```csharp
// Models.cs
using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;

public record CreateDrink(
    [Required, MinLength(2)] string Name,
    [Range(0.5, 100)] decimal Price);

public class DrinkItem
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public decimal Price { get; set; }
}

public class CafeDb(DbContextOptions<CafeDb> options) : DbContext(options)
{
    public DbSet<DrinkItem> Drinks => Set<DrinkItem>();
    protected override void OnModelCreating(ModelBuilder b)
        => b.Entity<DrinkItem>().Property(d => d.Price).HasPrecision(10, 2);
}
```

## Recap

- `WebApplication.CreateBuilder` unifies DI, config, logging, validation (`AddValidation()`), and `ProblemDetails`.
- Minimal API endpoints inject `CafeDb` (Scoped) and `CancellationToken` automatically and return compile-time checked `TypedResults`.
- EF Core SQLite stores `decimal` prices cleanly with `HasPrecision(10, 2)` and reads them efficiently with `.AsNoTracking()`.
- You can now design, test, diagnose, containerize, and ship complete `.NET 10` and `C# 14` applications.
