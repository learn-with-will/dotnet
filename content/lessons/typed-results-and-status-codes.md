---
slug: typed-results-and-status-codes
title: "TypedResults and HTTP Status Codes"
topic: web-api-and-efcore
kind: api
summary: "Return strongly-typed HTTP responses with TypedResults for accurate status codes, headers, and API schemas."
tags:
  - typed-results
  - status-codes
  - rest
  - http
related:
  - minimal-api-fundamentals
  - route-parameters-and-model-binding
  - openapi-and-endpoint-metadata
---

> **In one line:** Return Results or TypedResults to communicate accurate RESTful HTTP status codes and responses.

## The idea

A proper RESTful API must communicate the outcome of requests using standard HTTP status codes. Returning a `200 OK` when a resource was not found or when validation failed violates HTTP standards.

ASP.NET Core provides two ways to return results:
1. **`Results`**: Returns an `IResult` object specifying status codes and response bodies.
2. **`TypedResults`**: Returns strongly-typed result structures (e.g. `Results<Ok<User>, NotFound>`). In addition to returning status codes, `TypedResults` provides compile-time type verification, simplifies unit testing, and automatically generates accurate OpenAPI/Swagger documentation without extra attributes!

| HTTP Status | TypedResults Helper | Meaning |
|---|---|---|
| **200 OK** | `TypedResults.Ok(data)` | Request succeeded with response body |
| **201 Created** | `TypedResults.Created(uri, data)` | Resource created; includes Location header |
| **204 No Content** | `TypedResults.NoContent()` | Request succeeded; no body returned |
| **400 Bad Request** | `TypedResults.BadRequest(errors)` | Validation error or invalid payload |
| **404 Not Found** | `TypedResults.NotFound()` | Target resource does not exist |

> **Watch out:** Never return `null` when a resource is missing; returning `null` serializes to a `200 OK` with an empty body! Always return an explicit `TypedResults.NotFound()`.

## See it

Implement a complete RESTful handler returning strongly-typed status codes:

```csharp
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;

public record TodoItem(int Id, string Title, bool Completed);

public static class TodoEndpoints
{
    private static readonly List<TodoItem> Todos = [new(1, "Install SDK", true)];

    // Strongly-typed union result: returns Ok<TodoItem> OR NotFound
    public static Results<Ok<TodoItem>, NotFound> GetById(int id)
    {
        var item = Todos.FirstOrDefault(t => t.Id == id);

        if (item is null)
        {
            return TypedResults.NotFound(); // 404 Not Found
        }

        return TypedResults.Ok(item); // 200 OK with TodoItem
    }
}
```

The return type explicitly declares all possible HTTP outcomes to callers, unit tests, and OpenAPI generators.

## Go deeper

When returning **`201 Created`**, the HTTP specification requires a `Location` header indicating the URL of the newly created resource. `TypedResults.CreatedAtRoute` or `TypedResults.Created($"/todos/{item.Id}", item)` automatically populates the `Location` header and serializes the new object in the body.

## Watch out

- Returning null from an endpoint emits a 200 OK with an empty body; return TypedResults.NotFound() instead.
- Always return 204 NoContent for successful operations (like DELETE) that have no body to return.

## Remember

- Communicate accurate RESTful outcomes using TypedResults helpers.
- TypedResults provides strong typing for unit testing and automatic Swagger schema generation.
- Use 200 Ok, 201 Created, 204 NoContent, 400 BadRequest, and 404 NotFound appropriately.
