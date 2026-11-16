---
slug: openapi-and-endpoint-metadata
title: "OpenAPI and Endpoint Documentation"
topic: web-api-and-efcore
kind: tool
summary: "Document API endpoints with OpenAPI metadata, summaries, tags, and interactive Swagger UI."
tags:
  - openapi
  - swagger
  - documentation
  - metadata
related:
  - minimal-api-fundamentals
  - route-parameters-and-model-binding
  - typed-results-and-status-codes
---

> **In one line:** Describe Minimal API endpoints using OpenAPI extension methods to generate interactive documentation and schemas.

## The idea

Modern APIs require clear documentation so frontend developers and third-party consumers can understand endpoints, parameters, and response schemas. **OpenAPI** (formerly Swagger) is the industry-standard specification for documenting RESTful APIs.

ASP.NET Core includes native OpenAPI generation (`Microsoft.AspNetCore.OpenApi`). You annotate Minimal API endpoints using fluent extension methods:
- **`WithSummary("...")`**: A concise description of what the endpoint does.
- **`WithDescription("...")`**: Detailed documentation visible in Swagger UI.
- **`WithTags("...")`**: Categorizes endpoints into grouped sections in the documentation.
- **`Produces<T>(status)`**: Documents expected HTTP status codes and response schemas.

| Extension Method | Purpose | Documentation Output |
|---|---|---|
| `WithSummary` | Short title | Endpoint heading in UI |
| `WithDescription` | Detailed explanation | Expandable documentation text |
| `WithTags` | Categorization | Groups endpoints (e.g. "Orders", "Users") |
| `Produces<T>(200)` | Response contract | Schema definition for HTTP status codes |

> **Tip:** Endpoints that return `TypedResults` document their response schemas and status codes automatically without requiring explicit `Produces` attributes!

## See it

Enrich a Minimal API endpoint with OpenAPI documentation metadata:

```csharp
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOpenApi(); // Registers OpenAPI services

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi(); // Serves /openapi/v1.json
}

app.MapGet("/api/products/{id:int}", (int id) =>
{
    return TypedResults.Ok(new { Id = id, Name = "Mechanical Keyboard" });
})
.WithSummary("Retrieve a product by ID")
.WithDescription("Returns detailed catalog specifications for the requested product identifier.")
.WithTags("Catalog");

app.Run();
```

The endpoint is documented and grouped under the "Catalog" tag in OpenAPI schemas.

## Go deeper

OpenAPI documents can be used to automatically generate strongly-typed client SDKs. Using tools like **Kiota** or **NSwag**, frontend TypeScript developers or external C# consumers can generate complete client SDKs directly from your `/openapi/v1.json` endpoint, ensuring frontend and backend remain strictly synchronized.

Building modern RESTful web services in ASP.NET Core combines high-throughput Minimal API endpoints with Entity Framework Core data persistence. By leveraging automatic model binding, typed HTTP status results, and optimized LINQ to Entities change tracking, developers deliver secure, scalable cloud APIs with minimal boilerplate ceremony.

## Watch out

- Only expose Swagger UI or OpenAPI raw endpoints in Development environments; disable or secure them in production.
- Remember to call builder.Services.AddOpenApi() before app.MapOpenApi().

## Remember

- OpenAPI provides standardized, interactive documentation for RESTful APIs.
- Use WithSummary, WithDescription, and WithTags to document endpoints fluently.
- TypedResults automatically exports accurate status codes and response schemas to OpenAPI.
