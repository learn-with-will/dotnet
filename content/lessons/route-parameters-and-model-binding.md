---
slug: route-parameters-and-model-binding
title: "Route Patterns and Parameter Binding"
topic: web-api-and-efcore
kind: technique
summary: "Extract route tokens, query strings, headers, and JSON request bodies through automatic parameter binding."
tags:
  - routing
  - model-binding
  - parameters
  - http
related:
  - minimal-api-fundamentals
  - typed-results-and-status-codes
  - openapi-and-endpoint-metadata
---

> **In one line:** Minimal APIs automatically bind route tokens, query parameters, JSON bodies, and DI services into handler parameters.

## The idea

When an HTTP request arrives, the web API handler needs to extract incoming parametersâ€”such as record IDs from the URL route, search keywords from the query string, or payload objects from the JSON body.

ASP.NET Core uses **Automatic Model Binding** to inspect handler method parameters and resolve them according to standard inference rules:
1. **Route Values**: Matches tokens declared in the route pattern (e.g. `/users/{id:int}`).
2. **Services**: Types registered in the Dependency Injection container (e.g. `IOrderService`).
3. **Request Body**: Complex objects (classes, records) are parsed from the incoming JSON body.
4. **Query String**: Simple primitives not found in the route are read from the URL query string (`?page=2`).

| Source | Parameter Example | Request Origin |
|---|---|---|
| **Route Token** | `int id` | URL path: `/products/42` |
| **Query String** | `string? query, int page = 1` | Query params: `?query=laptop&page=2` |
| **JSON Body** | `CreateOrderDto order` | HTTP request body (JSON) |
| **DI Service** | `ILogger<Program> logger` | Injected from DI container |
| **Cancellation** | `CancellationToken ct` | Client connection state |

> **Tip:** You can enforce route constraints directly in the URL pattern: `/users/{id:int:min(1)}` ensures the handler only matches if `id` is a positive integer.

## See it

Implement an endpoint combining route parameters, JSON body, and DI services:

```csharp
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;

public record UpdateUserRequest(string Email, string PhoneNumber);

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

// Parameter binding:
// 'id' binds from route {id}
// 'request' binds from incoming JSON body
// 'logger' binds from the DI container automatically!
app.MapPut("/users/{id:int}", (int id, UpdateUserRequest request, ILogger<Program> logger) =>
{
    logger.LogInformation("Updating user {Id} with email {Email}", id, request.Email);

    return Results.Ok(new { Id = id, Updated = true });
});

app.Run();
```

The framework binds all three parameters from their respective sources automatically without manual parsing.

## Go deeper

If you need to override the default parameter binding inference, ASP.NET Core provides explicit binding attributes:
- `[FromRoute]`: Force binding from URL route.
- `[FromQuery]`: Force binding from query string.
- `[FromHeader(Name = "X-Api-Key")]`: Extract an HTTP header value.
- `[FromBody]`: Explicitly parse from JSON body.

## Watch out

- Only one parameter in a Minimal API handler can bind from the incoming JSON request body.
- Ensure route constraint types match parameter types (e.g. {id:int} matches int id).

## Remember

- Minimal APIs infer parameter sources (route, body, query, DI) automatically.
- Route constraints ({id:int}) validate URL parameters before invoking handlers.
- Inject services and CancellationToken directly into handler parameter lists.
