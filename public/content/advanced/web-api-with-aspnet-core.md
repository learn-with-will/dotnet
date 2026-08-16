---
id: lesson-21
slug: web-api-with-aspnet-core
title: "Build a Web API with ASP.NET Core"
level: advanced
order: 21
duration: 24
tags:
  - aspnet-core
  - web-api
  - minimal-apis
  - rest
  - openapi
summary: "Building an HTTP API with ASP.NET Core minimal APIs: creating the app with WebApplication, mapping GET/POST/PUT/DELETE endpoints, route and body model binding, returning typed results like Ok/NotFound/Created, using dependency injection in handlers, and OpenAPI documentation."
---

# Learning Objectives

By the end of this lesson you will be able to:

- Create an ASP.NET Core app with **`WebApplication`** and run it.
- Map **HTTP endpoints** (GET/POST/PUT/DELETE) with **minimal APIs**.
- Bind data from the **route**, **query string**, and **request body**.
- Return proper HTTP responses with **`Results`** (Ok, NotFound, Created, …).
- Use **dependency injection** in endpoints and expose **OpenAPI** docs.

# Why It Matters

A huge share of .NET work is building **web APIs** — HTTP services that power web and mobile front-ends
and connect systems. **ASP.NET Core** is the cross-platform framework for this, and **minimal APIs**
make a working endpoint just a few lines, so it's the perfect way to see everything you've learned come
together over HTTP.

# Concept Explanation

### What ASP.NET Core is

**ASP.NET Core** is Microsoft's cross-platform framework for web apps and APIs. It includes a web server
(Kestrel), routing, model binding, JSON handling, and built-in dependency injection and configuration.

### Minimal APIs

Create the project with `dotnet new web`. A minimal API builds a `WebApplication` and maps endpoints:

```csharp
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.MapGet("/", () => "Hello, API!");

app.Run();
```

`MapGet` connects a **route** to a **handler** (a lambda or method). `app.Run()` starts the server.

### Routing and HTTP verbs

Map the standard verbs, with **route parameters** in `{ }`:

```csharp
app.MapGet("/todos", () => todos);                 // list
app.MapGet("/todos/{id}", (int id) => Find(id));   // by id (id bound from the route)
app.MapPost("/todos", (Todo todo) => Add(todo));   // create (todo bound from JSON body)
app.MapPut("/todos/{id}", (int id, Todo todo) => Update(id, todo));
app.MapDelete("/todos/{id}", (int id) => Delete(id));
```

### Model binding

ASP.NET Core **binds** handler parameters automatically:

- Simple types matching a **route** segment (`{id}`) or **query string** come from there.
- A **complex type** (like `Todo`) is bound from the **JSON request body** and deserialized for you.
- Services (see below) come from **DI**.

### Returning results

Return a value (serialized to JSON) or use **`Results`**/**`TypedResults`** for explicit status codes:

```csharp
app.MapGet("/todos/{id}", (int id) =>
{
    var todo = Find(id);
    return todo is null ? Results.NotFound() : Results.Ok(todo);
});

app.MapPost("/todos", (Todo todo) =>
{
    Add(todo);
    return Results.Created($"/todos/{todo.Id}", todo);   // 201 + Location header
});
```

Common results: `Ok`, `NotFound`, `Created`, `NoContent`, `BadRequest`. This is how you follow HTTP
conventions (200, 201, 404, …).

### Dependency injection in endpoints

Register services on `builder.Services` (Lesson 20); the framework injects them into handlers by
parameter type:

```csharp
builder.Services.AddSingleton<ITodoStore, InMemoryTodoStore>();

app.MapGet("/todos", (ITodoStore store) => store.All());  // store injected
```

### OpenAPI

ASP.NET Core can generate an **OpenAPI** description of your API (the machine-readable contract behind
tools like Swagger UI), via `builder.Services.AddOpenApi()` and `app.MapOpenApi()`. .NET 10 improved
built-in OpenAPI support. It's great for documentation and client generation.

### Minimal APIs vs controllers

**Minimal APIs** (shown here) are concise and ideal for small-to-medium APIs and learning.
**Controllers (MVC)** offer more structure (attributes, filters, conventions) for larger apps. Both are
first-class in ASP.NET Core — neither replaces the other.

# Key Terminology

- **ASP.NET Core** — the cross-platform web framework.
- **`WebApplication`** — the app host that maps endpoints and runs the server.
- **Minimal API** — defining endpoints directly with `MapGet`/`MapPost`/… and handler lambdas.
- **Route parameter** — a value captured from the URL path (`/todos/{id}`).
- **Model binding** — populating handler parameters from route, query, body, or DI.
- **`Results` / `TypedResults`** — helpers to return HTTP responses with proper status codes.
- **OpenAPI** — a standard, machine-readable description of an HTTP API.

# Options and Trade-offs

| Decision | Minimal APIs | Controllers (MVC) | How to choose |
| -------- | ------------ | ----------------- | ------------- |
| Style | terse, endpoint-centric | structured, attribute-based | Minimal for small/medium APIs and learning; controllers for large apps needing conventions/filters. |
| Response | return value (JSON) | return value / `IActionResult` | Use `Results`/`TypedResults` for explicit status codes in both. |
| Data source | route/query/body/DI (auto) | same, via binding | Same binding model underneath. |

# Worked Example

A complete in-memory Todo API (minimal API + DI + proper results):

```csharp
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<TodoStore>();
var app = builder.Build();

app.MapGet("/todos", (TodoStore store) => store.All());

app.MapGet("/todos/{id}", (int id, TodoStore store) =>
    store.Find(id) is Todo t ? Results.Ok(t) : Results.NotFound());

app.MapPost("/todos", (Todo todo, TodoStore store) =>
{
    var created = store.Add(todo);
    return Results.Created($"/todos/{created.Id}", created);
});

app.MapDelete("/todos/{id}", (int id, TodoStore store) =>
    store.Remove(id) ? Results.NoContent() : Results.NotFound());

app.Run();

public record Todo(int Id, string Title, bool Done);

public class TodoStore
{
    private readonly List<Todo> _todos = [];
    private int _nextId = 1;

    public IEnumerable<Todo> All() => _todos;
    public Todo? Find(int id) => _todos.FirstOrDefault(t => t.Id == id);
    public Todo Add(Todo todo) { var t = todo with { Id = _nextId++ }; _todos.Add(t); return t; }
    public bool Remove(int id) => _todos.RemoveAll(t => t.Id == id) > 0;
}
```

`dotnet run`, then `POST /todos` with a JSON body, `GET /todos`, `GET /todos/1`, `DELETE /todos/1`. The
JSON body binds to `Todo`, the store is injected, and each endpoint returns the right status code.

# Real World Analogy

An API is a **restaurant's ordering window**. Each **route** is a menu item; the **HTTP verb** is what
you want done (GET = "show me", POST = "make a new one", DELETE = "cancel"); **model binding** is the
kitchen reading your written order (the JSON body); and the **status code** is the reply — "here you go"
(200), "made it" (201), or "we don't have that" (404).

# Examples

## Example 1 — Basic: a JSON endpoint

`app.MapGet("/time", () => new { now = DateTime.UtcNow });` returns JSON automatically — the object is
serialized with `System.Text.Json`.

**Why this works:** returning a value from a handler serializes it to a JSON 200 response.

## Example 2 — Real-world: RESTful resource

Mapping GET/POST/PUT/DELETE on `/todos` with correct status codes (200/201/204/404) gives clients a
predictable REST interface any front-end can consume.

**Why this works:** following HTTP verb + status conventions makes the API self-explanatory and standard.

## Example 3 — Pitfall: returning 200 for "not found"

Returning `null` (or an empty 200) when a resource doesn't exist misleads clients into thinking the call
succeeded.

**Why this bites:** clients rely on status codes. Return `Results.NotFound()` (404) so failures are
unambiguous.

# Common Mistakes

- **Ignoring status codes.** Use `Results.NotFound`/`Created`/etc. instead of returning bare values for errors.
- **Not validating input.** Check the bound model; return `Results.BadRequest(...)` on invalid data.
- **Doing blocking work in handlers.** Use `async` handlers and `await` I/O (Lesson 18).
- **Putting business logic in endpoints.** Delegate to injected services to keep handlers thin and testable.

# Best Practices

- Keep handlers **thin**; move logic into **injected services**.
- Follow **HTTP conventions**: correct verbs and status codes via `Results`/`TypedResults`.
- Make I/O handlers **`async`**; validate input and return `BadRequest` on failure.
- Enable **OpenAPI** for documentation and client generation.

# Summary

- **ASP.NET Core** is the cross-platform web framework; **minimal APIs** define endpoints concisely with `WebApplication`.
- Map **GET/POST/PUT/DELETE** to handlers; **model binding** fills parameters from route, query, body, and DI.
- Return responses with **`Results`/`TypedResults`** for correct status codes (Ok, NotFound, Created…).
- **Dependency injection** supplies services to handlers; **OpenAPI** documents the API.
- Minimal APIs and controllers are both valid — choose by app size and needs.

# Flash Cards

Q: What does `app.MapGet("/todos/{id}", (int id) => ...)` do, and where does `id` come from?
A: It maps an HTTP GET on /todos/{id} to the handler; `id` is bound from the route segment {id} by model binding.

Q: How is a complex parameter like a Todo object populated in a minimal API handler?
A: By model binding from the JSON request body — ASP.NET Core deserializes the body into the parameter type using System.Text.Json.

Q: Why return Results.NotFound() instead of null when a resource is missing?
A: So the client receives a 404 status code. Returning null/empty 200 falsely signals success; status codes are how HTTP communicates outcomes.

Q: How do you get a registered service into a minimal API endpoint?
A: Add it as a handler parameter; the framework injects it from DI by type (after you register it on builder.Services).

Q: What is OpenAPI used for?
A: It's a standard, machine-readable description of your API used for documentation (e.g., Swagger UI) and generating clients. Enable it with AddOpenApi()/MapOpenApi().

Q: Are minimal APIs a replacement for MVC controllers?
A: No — both are first-class in ASP.NET Core. Minimal APIs are concise (great for small/medium APIs); controllers add structure for larger apps.

# Exercises

### Easy
Create a `dotnet new web` app with a `GET /hello/{name}` endpoint that returns `"Hello, {name}!"`. Run it
and call it in a browser.

### Medium
Build a `GET /calc?a=..&b=..&op=..` endpoint that reads query parameters and returns the result as JSON,
returning `Results.BadRequest` for an unknown operator or division by zero.

### Challenging
Extend the Todo API worked example with `PUT /todos/{id}` (update) returning 200 or 404, add basic
validation (reject empty titles with 400), and register the store via DI. Test all endpoints with a tool
like `curl` or the built-in `.http` file. Explain each status code you return.

# Further Reading

- ASP.NET Core — *Minimal APIs overview*: <https://learn.microsoft.com/aspnet/core/fundamentals/minimal-apis/overview>
- ASP.NET Core — *Tutorial: minimal API*: <https://learn.microsoft.com/aspnet/core/tutorials/min-web-api>
- ASP.NET Core — *Create responses in minimal APIs*: <https://learn.microsoft.com/aspnet/core/fundamentals/minimal-apis/responses>
- ASP.NET Core — *Parameter binding in minimal APIs*: <https://learn.microsoft.com/aspnet/core/fundamentals/minimal-apis/parameter-binding>
- ASP.NET Core — *OpenAPI support*: <https://learn.microsoft.com/aspnet/core/fundamentals/openapi/overview>
