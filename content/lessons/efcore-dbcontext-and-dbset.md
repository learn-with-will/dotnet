---
slug: efcore-dbcontext-and-dbset
title: "DbContext and DbSet Entity Mapping"
topic: web-api-and-efcore
kind: concept
summary: "Map relational database tables to C# entity models using Entity Framework Core DbContext and DbSet<T>."
tags:
  - efcore
  - orm
  - dbcontext
  - dbset
related:
  - configuring-entities-and-relationships
  - migrations-and-database-updates
  - querying-and-tracking-with-efcore
---

> **In one line:** Entity Framework Core uses DbContext to manage database connections and DbSet<T> to represent tables.

## The idea

**Entity Framework Core (EF Core)** is the official, open-source Object-Relational Mapper (ORM) for .NET. An ORM bridges the gap between object-oriented C# code and relational database tables (PostgreSQL, SQL Server, SQLite).

EF Core revolves around two core building blocks:
1. **The Entity Class**: A plain C# class or record that maps to a database table. Each property maps to a database column.
2. **`DbContext`**: The central gateway to the database. It manages physical database connections, tracks entity changes, coordinates transactions, and executes queries.
3. **`DbSet<TEntity>`**: A property on your `DbContext` representing a specific database table, functioning as a queryable collection of entities.

| Component | Database Equivalent | C# Representation |
|---|---|---|
| **Entity** | Table Row | C# class instance (`new Product { ... }`) |
| **DbSet<T>** | Database Table | `public DbSet<Product> Products => Set<Product>();` |
| **DbContext** | Database Session / Transaction | Inherits from `Microsoft.EntityFrameworkCore.DbContext` |

> **Note:** EF Core is the modern cross-platform ORM, completely separate from legacy Entity Framework 6.x.

## See it

Declare an entity and a DbContext:

```csharp
using Microsoft.EntityFrameworkCore;

// Entity representing rows in the 'Products' table
public class Product
{
    public int Id { get; set; } // Primary key by convention
    public string Name { get; set; } = string.Empty;
    public decimal Price { get; set; }
}

// DbContext managing database interaction
public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    // DbSet representing the Products table
    public DbSet<Product> Products => Set<Product>();
}

// Register DbContext with SQLite or PostgreSQL in Program.cs
// builder.Services.AddDbContext<AppDbContext>(opt => opt.UseSqlite("Data Source=app.db"));
```

The `AppDbContext` handles translating C# queries into SQL commands automatically.

## Go deeper

By convention, EF Core automatically designates a property named **`Id`** or **`<ClassName>Id`** (e.g. `ProductId`) as the table's primary key. If the property is an integer, EF Core configures it as an auto-incrementing identity column in the underlying database.

Building modern RESTful web services in ASP.NET Core combines high-throughput Minimal API endpoints with Entity Framework Core data persistence. By leveraging automatic model binding, typed HTTP status results, and optimized LINQ to Entities change tracking, developers deliver secure, scalable cloud APIs with minimal boilerplate ceremony.

## Watch out

- Always register DbContext as Scoped in dependency injection; never register it as a Singleton.
- Do not confuse modern EF Core with legacy Entity Framework 6 (EF6); EF Core is the modern rewritten ORM.

## Remember

- EF Core maps C# entity classes to relational database tables.
- DbContext manages connections, transactions, and entity change tracking.
- DbSet<T> represents a database table and serves as the entry point for LINQ queries.
