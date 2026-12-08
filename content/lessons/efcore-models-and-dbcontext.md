---
slug: efcore-models-and-dbcontext
title: "DbContext, entities and relationships"
topic: ef-core
kind: concept
summary: "Model relational tables with EF Core DbContext and DbSet<T>, configure precision and one-to-many relationships via Fluent API, and avoid EF6 confusion."
goal: "Define EF Core entity classes, DbContext sets, and Fluent API relationship and decimal-precision configuration."
requires: [openapi-and-metadata]
aliases: [efcore-dbcontext-and-dbset, configuring-entities-and-relationships]
api: ["DbContext", "DbSet<T>", "HasPrecision"]
tags: [ef-core, database, orm, sqlite]
related: [efcore-migrations, efcore-querying-and-tracking]
---
## Why you need it

> **Key idea:** **Entity Framework Core (EF Core)** maps C# classes and LINQ queries directly to SQLite, PostgreSQL, or SQL Server tables without writing boilerplate ADO.NET plumbing.

Corner Café needs its menu categories and drinks persisted across restarts. EF Core lets you model `Category` and `MenuItem` as plain C# classes, enforce column lengths and decimal precision, and save changes safely through `DbContext`.

## `DbContext`, `DbSet<T>`, and Fluent API configuration

> **`DbContext`:** the EF Core session object representing a connection to the database, querying tables via `DbSet<T>` and saving pending edits via `SaveChangesAsync()`.

Note that **EF Core** is Microsoft's modern, cross-platform, open-source ORM—a completely separate codebase from legacy Windows-only **Entity Framework 6 (EF6)**. Always install `Microsoft.EntityFrameworkCore.*` packages (`-v 10.0.*` when targeting `net10.0`).

Configure decimal precision (`.HasPrecision(10, 2)`) and relationships inside `OnModelCreating` using the Fluent API so your domain classes stay clean:

```csharp
// CafeEntities.cs
public class Category
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public List<MenuItem> Items { get; } = [];
}

public class MenuItem
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public decimal Price { get; set; }
    public int CategoryId { get; set; }
    public Category? Category { get; set; }
}
```

```csharp
// CafeDbContext.cs
using Microsoft.EntityFrameworkCore;

public class CafeDbContext(DbContextOptions<CafeDbContext> options) : DbContext(options)
{
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<MenuItem> MenuItems => Set<MenuItem>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<MenuItem>(b =>
        {
            b.Property(m => m.Name).HasMaxLength(80).IsRequired();
            b.Property(m => m.Price).HasPrecision(10, 2);
            b.HasOne(m => m.Category).WithMany(c => c.Items).HasForeignKey(m => m.CategoryId);
        });
    }
}
```

Register `builder.Services.AddDbContext<CafeDbContext>(opt => opt.UseSqlite("Data Source=cafe.db"));` in ASP.NET Core (automatically registered as **Scoped**).

> **You might think:** Storing `DbContext` as a `Singleton` avoids database connection overhead.
>
> **Actually:** `DbContext` is **not thread-safe** and tracks entities for a single unit of work. Keep `DbContext` **Scoped** per HTTP request or scope (`AddDbContext`), never `Singleton`.

## Common mistakes

- **Confusing EF Core with legacy EF6.** Legacy `EntityFramework` (`System.Data.Entity`) is separate from modern `Microsoft.EntityFrameworkCore`. Use `Microsoft.EntityFrameworkCore.*`.
- **Sharing one `DbContext` across concurrent tasks.** Running two queries simultaneously on the same `DbContext` instance throws `InvalidOperationException`. Use separate scopes or `IDbContextFactory<T>`.
- **Omitting `.HasPrecision(10, 2)` on `decimal` price columns.** Without explicit precision, SQL Server warns about silent truncation and migrations may pick unexpected defaults.

## Recap

- `DbContext` represents a unit-of-work database session with `DbSet<T>` properties for each table.
- Register `AddDbContext<T>(...)` so DI injects a Scoped instance per request.
- Use `OnModelCreating` Fluent API (`HasMaxLength`, `HasPrecision`, `HasOne`/`WithMany`) to keep database mapping rules explicit.
- EF Core is modern and cross-platform—never confuse it with legacy EF6.

**You now know how EF Core models and `DbContext` work.** Next, lesson 18.2 evolves your database schema cleanly across releases using EF Core migrations.
