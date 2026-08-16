---
id: lesson-22
slug: data-access-with-ef-core
title: "Data Access with EF Core"
level: advanced
order: 22
duration: 24
tags:
  - ef-core
  - orm
  - dbcontext
  - migrations
  - linq
summary: "Talking to a database with Entity Framework Core: what an ORM is (and why EF Core is not EF6), defining entities and a DbContext, code-first migrations, querying with LINQ translated to SQL, and doing CRUD through change tracking and SaveChanges."
---

# Learning Objectives

By the end of this lesson you will be able to:

- Explain what an **ORM** is and how **EF Core** differs from the legacy **EF6**.
- Define **entities** and a **`DbContext`** with **`DbSet<T>`** properties.
- Create and apply **migrations** (code-first) to build a database schema.
- Query with **LINQ** and perform **CRUD** using **change tracking** and **`SaveChanges`**.

# Why It Matters

Most applications store data in a relational database. **Entity Framework Core** is .NET's most popular
**ORM** — it lets you work with **C# objects** instead of hand-writing SQL, translating your LINQ queries
to SQL and mapping rows back to objects. It's the natural data layer behind the Web API you just built.

# Concept Explanation

### What an ORM is (and EF Core vs EF6)

An **ORM (Object-Relational Mapper)** bridges C# objects and database tables: classes ↔ tables, objects ↔
rows, properties ↔ columns. **EF Core** is the modern, cross-platform, open-source ORM. It is a
**different product** from the legacy **Entity Framework 6.x** (Windows-focused, not the same codebase) —
a common confusion. New apps use EF Core.

### Setup

Add EF Core and a database **provider** (SQLite is great for learning):

```bash
dotnet add package Microsoft.EntityFrameworkCore.Sqlite
dotnet tool install --global dotnet-ef      # the migrations CLI tool
```

### Entities and the DbContext

**Entities** are plain C# classes (POCOs). A property named `Id` (or `ClassNameId`) becomes the primary
key **by convention**. The **`DbContext`** represents a session with the database; each **`DbSet<T>`** maps
to a table:

```csharp
using Microsoft.EntityFrameworkCore;

public class Product
{
    public int Id { get; set; }              // primary key by convention
    public string Name { get; set; } = "";
    public decimal Price { get; set; }
}

public class ShopContext : DbContext
{
    public DbSet<Product> Products => Set<Product>();

    protected override void OnConfiguring(DbContextOptionsBuilder options)
        => options.UseSqlite("Data Source=shop.db");
}
```

### Migrations (code-first)

**Code-first** means you define entities in C# and let EF generate the schema. A **migration** is a
generated, versioned description of schema changes:

```bash
dotnet ef migrations add InitialCreate   # generate a migration from your model
dotnet ef database update                # apply it — creates/updates the database
```

Change your model later, add another migration, and update again — your schema evolves in step with your
code, tracked in source control.

### Querying with LINQ

EF Core translates **LINQ** queries into **SQL** and runs them on the database:

```csharp
using var db = new ShopContext();

var cheap = db.Products
    .Where(p => p.Price < 20m)
    .OrderBy(p => p.Name)
    .ToList();                 // executes SQL here
```

Only the rows you asked for come back — the filtering happens in the database, not in memory.

### CRUD and change tracking

The `DbContext` **tracks** the entities it loads, so it knows what changed. You make changes to objects,
then call **`SaveChanges`** once to persist them:

```csharp
using var db = new ShopContext();

// Create
db.Products.Add(new Product { Name = "Mug", Price = 9.99m });
db.SaveChanges();

// Read
Product? mug = db.Products.FirstOrDefault(p => p.Name == "Mug");

// Update (tracked entity — just change it and save)
if (mug is not null) { mug.Price = 7.99m; db.SaveChanges(); }

// Delete
if (mug is not null) { db.Products.Remove(mug); db.SaveChanges(); }
```

For read-only queries you can add **`AsNoTracking()`** to skip tracking overhead.

# Key Terminology

- **ORM** — maps objects to relational tables; **EF Core** is .NET's modern ORM (≠ EF6).
- **Provider** — the database-specific plugin (SQLite, SQL Server, PostgreSQL, …).
- **Entity** — a C# class mapped to a table; `Id` is the primary key by convention.
- **`DbContext`** — a session/unit-of-work with the database.
- **`DbSet<T>`** — a queryable collection mapped to a table.
- **Migration** — a versioned, generated schema change (code-first).
- **Change tracking** — the context notes modifications so `SaveChanges` can persist them.
- **`SaveChanges`** — writes all pending changes in one transaction.

# Options and Trade-offs

| Decision | Option A | Option B | How to choose |
| -------- | -------- | -------- | ------------- |
| Data access | **EF Core** (ORM) | raw ADO.NET / Dapper | EF Core for productivity and LINQ; Dapper/ADO.NET for max control or hot-path SQL. |
| Schema | **code-first migrations** | database-first | Code-first when C# owns the model; database-first when the DB already exists/other teams own it. |
| Query tracking | tracked (default) | **`AsNoTracking()`** | Tracked for read-then-update; `AsNoTracking` for read-only queries (faster, less memory). |
| Provider | **SQLite** (learning/local) | SQL Server / PostgreSQL | SQLite for local/dev/tests; a server DB for production scale. |

# Worked Example

A complete, runnable CRUD cycle over SQLite:

```csharp
using Microsoft.EntityFrameworkCore;

using (var db = new ShopContext())
{
    db.Database.EnsureCreated();               // for demos; use migrations in real apps

    db.Products.Add(new Product { Name = "Notebook", Price = 4.50m });
    db.Products.Add(new Product { Name = "Pen", Price = 1.20m });
    db.SaveChanges();
}

using (var db = new ShopContext())
{
    var items = db.Products.Where(p => p.Price < 5m).OrderBy(p => p.Price).ToList();
    foreach (var p in items)
        Console.WriteLine($"{p.Name}: {p.Price:C}");   // Pen: $1.20, Notebook: $4.50

    var pen = db.Products.First(p => p.Name == "Pen");
    pen.Price = 0.99m;                          // tracked change
    db.SaveChanges();                           // UPDATE issued
}
```

EF Core creates the table, inserts rows, translates the LINQ filter to SQL, and — because the context
tracks `pen` — turns the price change into an `UPDATE` when you call `SaveChanges`.

# Real World Analogy

EF Core is a **bilingual translator** between your app (which speaks **C# objects**) and the database
(which speaks **SQL tables**). You describe what you want in your language; the translator converts it to
SQL, gets the answer, and hands it back as objects. **Migrations** are the translator keeping the two
countries' rulebooks (your model and the schema) in sync as things change.

# Examples

## Example 1 — Basic: save and query

`db.Products.Add(...); db.SaveChanges();` inserts a row; `db.Products.ToList()` reads them back as
objects — no SQL written by hand.

**Why this works:** the `DbSet` maps to a table and EF generates the INSERT/SELECT for you.

## Example 2 — Real-world: API + EF Core

The Todo API from the previous lesson can swap its in-memory store for a `DbContext`, registered as a
**scoped** service, giving real persistence with the same endpoint code.

**Why this works:** EF Core plugs into DI; the scoped `DbContext` matches the request lifetime.

## Example 3 — Pitfall: the N+1 query problem

Looping over orders and lazily touching each order's customer can fire one query **per order** (N+1),
hammering the database.

**Why this bites:** many small round-trips are slow. Load related data up front with **`Include`** (eager
loading) or project exactly what you need with `Select`.

# Common Mistakes

- **Confusing EF Core with EF6.** EF Core is the modern, cross-platform ORM — a separate product.
- **Forgetting `SaveChanges`.** Changes to tracked entities aren't persisted until you call it.
- **The N+1 problem.** Use `Include`/projection instead of lazily loading in a loop.
- **Tracking read-only queries.** Use `AsNoTracking()` for pure reads to save overhead.
- **Using `EnsureCreated` in production.** It's for demos/tests; use **migrations** for real schemas.

# Best Practices

- Use **code-first migrations** to evolve the schema alongside your code, in source control.
- Keep the **`DbContext` short-lived** (per request/scope); don't share one across threads.
- Use **`AsNoTracking()`** for read-only queries and **`Include`**/projection to avoid N+1.
- Let **LINQ** filter/sort in the database; don't pull whole tables into memory.

# Summary

- **EF Core** is .NET's modern **ORM** (distinct from **EF6**); it maps C# objects to relational tables.
- Define **entities** and a **`DbContext`** with **`DbSet<T>`** properties; `Id` is the key by convention.
- Use **code-first migrations** (`dotnet ef migrations add` / `database update`) to build the schema.
- **LINQ** queries translate to **SQL**; **change tracking** + **`SaveChanges`** persist CRUD operations.
- Watch for **N+1** (use `Include`/projection) and prefer **`AsNoTracking`** for read-only queries.

# Flash Cards

Q: What is an ORM, and is EF Core the same as EF6?
A: An Object-Relational Mapper maps C# objects to database tables. EF Core is the modern, cross-platform ORM — a different product from the legacy Entity Framework 6.x.

Q: What are DbContext and DbSet<T>?
A: DbContext represents a session/unit-of-work with the database; each DbSet<T> is a queryable collection mapped to a table.

Q: What is a code-first migration?
A: A generated, versioned description of schema changes derived from your C# model. `dotnet ef migrations add` creates one; `dotnet ef database update` applies it.

Q: How does EF Core know to issue an UPDATE when you change a loaded object?
A: Change tracking — the DbContext tracks entities it loaded, detects modifications, and turns them into SQL when you call SaveChanges.

Q: What is the N+1 query problem and how do you avoid it?
A: Firing one extra query per item (e.g., per order's customer) while looping. Avoid it with Include (eager loading) or by projecting the needed data with Select.

Q: When should you use AsNoTracking()?
A: For read-only queries where you won't modify the results — it skips change-tracking overhead, using less memory and running faster.

# Exercises

### Easy
Create a `Product` entity and a `ShopContext` using the SQLite provider. Add two products and print them
back with a LINQ query. (Use `EnsureCreated()` for simplicity.)

### Medium
Add a migration with `dotnet ef migrations add InitialCreate` and apply it with `dotnet ef database
update`. Then implement update and delete for a product and verify with a query.

### Challenging
Model `Order` and `OrderItem` with a one-to-many relationship. Insert an order with several items, then
query orders and print their items using `Include` to avoid N+1. Explain what SQL you'd expect EF Core to
generate and why `Include` matters.

# Further Reading

- EF Core — *Overview*: <https://learn.microsoft.com/ef/core/>
- EF Core — *Getting started*: <https://learn.microsoft.com/ef/core/get-started/overview/first-app>
- EF Core — *Migrations*: <https://learn.microsoft.com/ef/core/managing-schemas/migrations/>
- EF Core — *Querying data (LINQ)*: <https://learn.microsoft.com/ef/core/querying/>
- EF Core — *Loading related data (`Include`)*: <https://learn.microsoft.com/ef/core/querying/related-data/>
