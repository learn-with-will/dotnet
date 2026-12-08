---
slug: openapi-and-metadata
title: "OpenAPI and endpoint metadata"
topic: aspnet-core-apis
kind: task
summary: "Generate OpenAPI JSON specs natively in ASP.NET Core with Microsoft.AspNetCore.OpenApi, and enrich routes with names and summaries."
goal: "Expose an OpenAPI specification in ASP.NET Core 10 using AddOpenApi/MapOpenApi and document endpoints with fluent metadata."
requires: [typed-results-and-middleware]
aliases: [openapi-and-endpoint-metadata]
api: ["AddOpenApi()", "MapOpenApi()", "WithSummary()"]
tags: [openapi, aspnet-core, documentation, metadata]
related: [typed-results-and-middleware, project-cafe-web-api]
---
## Why you need it

> **Key idea:** **`Microsoft.AspNetCore.OpenApi`** generates an up-to-date **OpenAPI JSON** contract directly from your Minimal API signatures and `TypedResults`.

Frontend apps, mobile clients, and API testers need an accurate machine-readable contract for Corner Café's routes, request schemas, and status codes. Maintaining a separate YAML doc by hand quickly drifts out of sync.

## Built-in OpenAPI generation in `.NET 10`

> **OpenAPI:** a language-neutral JSON/YAML specification describing an HTTP API's paths, parameters, request bodies, and response codes.

Install the `net10.0`-matching `Microsoft.AspNetCore.OpenApi` package (pinning `-v 10.0.*` if newer major SDK packages exist on NuGet):

```bash
dotnet add package Microsoft.AspNetCore.OpenApi -v 10.0.12
```

Register `builder.Services.AddOpenApi();` and map `/openapi/v1.json` with `app.MapOpenApi();` in Development:

```csharp
// Program.cs
using Microsoft.AspNetCore.Http.HttpResults;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOpenApi();
builder.Services.AddSingleton<MenuStore>();

var app = builder.Build();
if (app.Environment.IsDevelopment()) app.MapOpenApi();

var api = app.MapGroup("/api/drinks").WithTags("Menu");

api.MapGet("/", (MenuStore store, decimal? maxPrice) => TypedResults.Ok(store.List(maxPrice)))
   .WithName("GetDrinks")
   .WithSummary("List Corner Café drinks")
   .WithDescription("Optionally filters drinks by maximum price.");

api.MapGet("/{id:int}", Results<Ok<Drink>, NotFound> (int id, MenuStore store) =>
    store.Find(id) is { } drink ? TypedResults.Ok(drink) : TypedResults.NotFound())
   .WithName("GetDrinkById");

app.Run();
```

## Why `WithName`, `WithTags`, and `TypedResults` matter

| Metadata call | Effect in `/openapi/v1.json` |
|---|---|
| `.WithName("GetDrinks")` | Sets `operationId` (used by client code generators and `CreatedAtRoute`) |
| `.WithTags("Menu")` | Groups related routes cleanly in API docs |
| `.WithSummary(...)` / `.WithDescription(...)` | Adds human-readable summaries for each endpoint |
| `Results<Ok<Drink>, NotFound>` | Documents both `200` schema and `404` response automatically |

> **You might think:** ASP.NET Core still ships Swashbuckle (`AddSwaggerGen`) in default templates.
>
> **Actually:** Starting in .NET 9/10, the official template uses Microsoft's built-in `Microsoft.AspNetCore.OpenApi` (`MapOpenApi()`), which also integrates with **Scalar** or **Swagger UI** if you want an interactive browser page.

## Try it

**Step 1.** Add `Microsoft.AspNetCore.OpenApi -v 10.0.12` to `CafeApi`, configure `AddOpenApi()` and `MapOpenApi()`, and run `dotnet run`.

**Step 2.** Request `/openapi/v1.json` in your browser or with `curl` and confirm `GetDrinks`, `GetDrinkById`, and the `Drink` schema appear cleanly.

## Common mistakes

- **Installing a mismatched OpenAPI package version (`11.x` on `net10.0`).** Pin `-v 10.0.*` when targeting `net10.0` to avoid compiler analyzer version mismatches (`CS9057`).
- **Exposing `/openapi/v1.json` unconditionally in production when internal.** Guard `app.MapOpenApi()` inside `if (app.Environment.IsDevelopment())` unless your API is intentionally public.
- **Returning untyped `IResult` (`Results.Ok`) instead of `TypedResults`.** Untyped `IResult` prevents OpenAPI from knowing the `200` response body schema unless you add `.Produces<Drink>()` manually.

## Recap

- Add `Microsoft.AspNetCore.OpenApi` (`-v 10.0.*` for .NET 10), call `AddOpenApi()`, and expose `/openapi/v1.json` with `MapOpenApi()`.
- Enrich routes and `MapGroup` builders with `.WithName()`, `.WithTags()`, `.WithSummary()`, and `.WithDescription()`.
- Pair `TypedResults` union return types with OpenAPI so response codes and schemas stay accurate automatically.

**You have finished chapter 17.** Next, chapter 18 persists Corner Café's menu and orders in a real SQLite database using Entity Framework Core.
