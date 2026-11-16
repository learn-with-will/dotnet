---
slug: minimal-api-fundamentals
title: "Minimal API Fundamentals"
topic: web-api-and-efcore
kind: concept
summary: "Build high-throughput HTTP endpoints in ASP.NET Core using minimal APIs without controller boilerplate."
tags:
  - aspnetcore
  - minimal-api
  - web-api
  - http
related:
  - route-parameters-and-model-binding
  - typed-results-and-status-codes
  - openapi-and-endpoint-metadata
---

> **In one line:** Minimal APIs in ASP.NET Core define lightweight HTTP endpoints using concise lambda mapping methods.

## The idea

Traditionally in ASP.NET Core, building HTTP web APIs required **Controllers**: inheriting from `ControllerBase`, decorating classes with `[ApiController]` and `[Route]`, and writing action methods.

Modern ASP.NET Core introduces **Minimal APIs**. Minimal APIs allow you to build fully-featured, production-ready RESTful web endpoints directly in `Program.cs` using simple lambda functions. They eliminate controller ceremony, reduce memory overhead, and offer industry-leading request throughput.

Minimal API routing methods match HTTP verbs:
- **`app.MapGet(pattern, handler)`**: Responds to HTTP GET requests.
- **`app.MapPost(pattern, handler)`**: Responds to HTTP POST requests.
- **`app.MapPut(pattern, handler)`**: Responds to HTTP PUT requests.
- **`app.MapDelete(pattern, handler)`**: Responds to HTTP DELETE requests.

| Feature | Controllers (MVC) | Minimal APIs |
|---|---|---|
| **Structure** | Classes in `Controllers/` folder | Mapped directly in `Program.cs` |
| **Boilerplate** | High (attributes, base classes) | Minimal (lambdas or static methods) |
| **Performance** | Baseline reflection-based | Highly optimized; Native AOT compatible |
| **Use Case** | Complex legacy MVC architectures | Modern cloud microservices, APIs |

> **Tip:** Controllers and Minimal APIs can exist side-by-side in the exact same application. You do not have to choose one exclusively.

## See it

Create a running HTTP web service in 6 lines of code:

```csharp
using Microsoft.AspNetCore.Builder;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

// Map basic GET endpoint returning text
app.MapGet("/", () => "Welcome to modern ASP.NET Core!");

// Map GET endpoint returning JSON object
app.MapGet("/api/health", () => new { Status = "Healthy", Timestamp = DateTime.UtcNow });

app.Run();
```

When launched with `dotnet run`, ASP.NET Core starts the Kestrel web server and serves JSON instantly.

## Go deeper

Minimal APIs support **Route Groups** via `app.MapGroup("/api/v1/orders")`. Route groups let you organize endpoints logically, applying common route prefixes, authentication policies, rate limiting, and OpenAPI metadata across all endpoints in the group simultaneously without repetition.

Building modern RESTful web services in ASP.NET Core combines high-throughput Minimal API endpoints with Entity Framework Core data persistence. By leveraging automatic model binding, typed HTTP status results, and optimized LINQ to Entities change tracking, developers deliver secure, scalable cloud APIs with minimal boilerplate ceremony.

Building modern RESTful web services in ASP.NET Core combines high-throughput Minimal API endpoints with Entity Framework Core data persistence. By leveraging automatic model binding, typed HTTP status results, and optimized LINQ to Entities change tracking, developers deliver secure, scalable cloud APIs with minimal boilerplate ceremony.

## Watch out

- Do not stuff thousands of lines of endpoint logic into Program.cs; organize endpoints into extension methods or route groups.
- Remember that endpoints return 200 OK by default when returning an object.

## Remember

- Minimal APIs define HTTP endpoints with minimal ceremony using lambda mapping methods.
- app.MapGet, MapPost, MapPut, and MapDelete map directly to HTTP verbs.
- Minimal APIs deliver exceptional performance and are fully compatible with Native AOT.
