---
slug: querying-and-tracking-with-efcore
title: "Querying and Change Tracking with EF Core"
topic: web-api-and-efcore
kind: pattern
summary: "Query databases via LINQ to Entities, optimize read performance with AsNoTracking, and avoid N+1 queries."
tags:
  - linq-to-entities
  - change-tracking
  - asnotracking
  - n-plus-one
related:
  - efcore-dbcontext-and-dbset
  - configuring-entities-and-relationships
  - migrations-and-database-updates
---

> **In one line:** Query databases with LINQ, optimize read queries using AsNoTracking, and prevent N+1 queries with eager loading.

## The idea

When you write LINQ queries against a `DbSet<T>`, EF Core translates the C# expression tree into native SQL sent to the database. Understanding how EF Core manages data is critical for building fast, reliable applications:

1. **Change Tracking**:
   By default, when EF Core queries entities, it takes a snapshot of their values in memory. When you mutate entity properties and call **`await db.SaveChangesAsync()`**, EF Core detects what changed and automatically generates the minimal `UPDATE` SQL statements!
2. **Read-Only Optimization with `AsNoTracking()`**:
   For read-only queries (like generating a report or returning JSON from an API), tracking snapshots wastes CPU and memory. Appending **`.AsNoTracking()`** disables snapshot tracking, boosting query performance significantly.
3. **The N+1 Query Problem**:
   Accessing child navigation properties inside a loop triggers a separate database query for every single iteration. Solve this by **eager loading** related data using **`.Include()`** upfront.

| Query Pattern | Tracking Overhead? | SQL Generated | Best For |
|---|---|---|---|
| `db.Products.ToListAsync()` | Yes (Snapshot tracking) | Single `SELECT` | Fetching entities to update/delete |
| `db.Products.AsNoTracking().ToListAsync()` | **No (Zero overhead)** | Single `SELECT` | Read-only API GET endpoints |
| `db.Orders.Include(o => o.Items)` | Eager loaded | Single `JOIN` query | Loading parent and child collections |

> **Tip:** In read-only Web API endpoints, always use `.AsNoTracking()`. It is the easiest way to double read throughput in EF Core applications.

## See it

Query with `AsNoTracking` and update tracked entities:

```csharp
using Microsoft.EntityFrameworkCore;

// 1. Read-only query optimized with AsNoTracking()
var activeProducts = await db.Products
    .AsNoTracking()
    .Where(p => p.Price > 50m)
    .ToListAsync();

// 2. Tracked mutation query:
var productToUpdate = await db.Products.FindAsync(1);
if (productToUpdate != null)
{
    // Modify property in memory
    productToUpdate.Price = 45m;

    // EF Core change tracker detects mutation and issues SQL UPDATE:
    await db.SaveChangesAsync();
}

// 3. Eager loading with Include to avoid N+1 query problem:
var ordersWithItems = await db.Orders
    .Include(o => o.LineItems) // Loads related children in a single JOIN
    .ToListAsync();
```

EF Core automatically translates the LINQ operations into optimized SQL.

## Go deeper

If you want to update an entity without loading it from the database first, modern EF Core provides **`ExecuteUpdateAsync`** and **`ExecuteDeleteAsync`**:
`await db.Products.Where(p => p.Price < 10m).ExecuteDeleteAsync();`. This executes a raw SQL `DELETE` directly in the database without loading entities into memory or using the change tracker!

## Watch out

- Never access navigation properties inside a foreach loop without eager loading (Include); this causes the disastrous N+1 query problem.
- Remember that calling SaveChangesAsync persists all tracked modifications made across the entire DbContext session.

## Remember

- EF Core translates LINQ to Entities queries into native SQL.
- Use AsNoTracking() on read-only queries to eliminate memory and snapshot overhead.
- Use .Include() to eager-load related child collections and prevent N+1 query bottlenecks.
