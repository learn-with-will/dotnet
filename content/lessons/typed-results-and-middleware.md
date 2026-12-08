---
slug: typed-results-and-middleware
title: "TypedResults, middleware and errors"
topic: aspnet-core-apis
kind: task
summary: "Return compile-time checked HTTP responses with TypedResults, format errors with ProblemDetails, and order ASP.NET Core middleware."
goal: "Return typed HTTP status codes using TypedResults, configure ProblemDetails exception handling, and sequence ASP.NET Core middleware."
requires: [minimal-apis-and-routing]
aliases: [typed-results-and-status-codes]
api: ["TypedResults", "Results<T1>", "AddProblemDetails()"]
tags: [aspnet-core, typed-results, middleware, problemdetails]
related: [minimal-apis-and-routing, openapi-and-metadata]
---
## Why you need it

> **Key idea:** **`TypedResults`** gives you compile-time checked HTTP status codes (`200`, `201`, `404`), while **`ProblemDetails`** turns unhandled errors into standard RFC 9110 JSON.

Returning raw `Drink?` from `GET /api/drinks/99` sends `200 OK` with empty/null output instead of `404 Not Found`. And returning plain `Results.Ok(...)` hides the response type from OpenAPI and unit tests.

## How the middleware pipeline runs

> **Middleware:** a component plugged into the ASP.NET Core request pipeline (`app.Use...`) that inspects or transforms requests before passing them to the next component and back out.

```sequence
@steps
actor cli: Client | HTTP caller @primary
actor mw1: UseExceptionHandler | catches unhandled errors @blue
actor mw2: UseAuthentication / CORS | checks auth & headers @amber
actor ep: Endpoint | TypedResults handler @green
cli -> mw1: Sends HTTP request
= Every request enters the outermost middleware first.
mw1 -> mw2: next()
= Exception middleware passes control inward to routing and auth middleware.
mw2 -> ep: Matches /api/drinks/{id}
= The matched Minimal API endpoint executes and returns TypedResults.
ep --> mw1: Returns status & JSON
= Responses flow back outward; unhandled exceptions are caught by UseExceptionHandler and formatted as ProblemDetails.
mw1 --> cli: HTTP 200 / 201 / 404 / 500
= The client receives a standard status code and consistent JSON body.
```

## Strongly typed status codes with `TypedResults`

Use `Results<Ok<Drink>, NotFound>` as the endpoint return type so the compiler enforces that every path returns a documented `TypedResults` response (`TypedResults.Ok(drink)`, `TypedResults.Created(...)`, `TypedResults.NotFound()`):

```csharp
// Endpoints.cs
using Microsoft.AspNetCore.Http.HttpResults;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddProblemDetails();
builder.Services.AddSingleton<MenuStore>();

var app = builder.Build();
app.UseExceptionHandler();

app.MapGet("/api/drinks/{id:int}", Results<Ok<Drink>, NotFound> (int id, MenuStore store) =>
    store.Find(id) is { } drink ? TypedResults.Ok(drink) : TypedResults.NotFound());

app.MapPost("/api/drinks", Created<Drink> (CreateDrinkDto dto, MenuStore store) =>
{
    var created = store.Add(dto.Name, dto.Price);
    return TypedResults.Created($"/api/drinks/{created.Id}", created);
});

app.Run();
```

> **You might think:** Returning `Results.Ok(drink)` and `TypedResults.Ok(drink)` behave identically in unit tests and OpenAPI.
>
> **Actually:** `Results.Ok` returns the untyped `IResult` interface, hiding the concrete `Ok<Drink>` type! `TypedResults.Ok(drink)` returns `Ok<Drink>`, letting xUnit assert `Assert.IsType<Ok<Drink>>(result.Result)` directly and letting OpenAPI infer response schemas automatically.

## Try it

**Step 1.** Add `builder.Services.AddProblemDetails();` and `app.UseExceptionHandler();` to your `CafeApi` project, plus the `GET /{id:int}` and `POST /` endpoints above.

**Step 2.** Request `GET /api/drinks/999` and verify HTTP `404` returns, then `POST /api/drinks` with `{"name":"Mocha","price":5.25}` and verify HTTP `201 Created` returns with a `Location` header.

## Common mistakes

- **Registering `app.UseExceptionHandler()` after endpoints.** Middleware runs in registration order; exception handlers must sit near the top of the pipeline before endpoints run.
- **Returning `200 OK` with `null` when an ID is missing.** Return `TypedResults.NotFound()` whenever a lookup by ID finds no record.
- **Writing responses after `await next()` when headers were already sent.** Never modify response status codes once the body stream has started writing.

## Recap

- ASP.NET Core middleware forms an ordered pipeline around your endpoints—put `UseExceptionHandler()` early.
- Register `AddProblemDetails()` + `UseExceptionHandler()` to emit consistent RFC 9110 JSON errors.
- Return `TypedResults.Ok`, `Created`, `BadRequest`, or `NotFound` paired with `Results<...>` union return types for compile-time checking, clean OpenAPI schemas, and easy unit testing.

**You now know how `TypedResults` and middleware work.** Next, lesson 17.3 publishes live API contracts with OpenAPI and endpoint metadata.
