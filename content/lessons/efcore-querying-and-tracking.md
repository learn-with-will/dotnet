---
slug: efcore-querying-and-tracking
title: "Querying, tracking and performance"
topic: ef-core
kind: task
summary: "Speed up read-only EF Core queries with AsNoTracking() and Select projections, prevent N+1 queries, and run bulk updates with ExecuteUpdateAsync."
goal: "Optimize EF Core LINQ queries using AsNoTracking, Select projections, eager loading, and ExecuteUpdateAsync/ExecuteDeleteAsync."
requires: [efcore-migrations]
aliases: [querying-and-tracking-with-efcore]
api: ["AsNoTracking()", "ExecuteUpdateAsync", "Include"]
tags: [ef-core, linq, performance, database]
related: [efcore-migrations, linq-deferred-execution]
---
## Why you need it

> **Key idea:** Turn off change tracking with **`.AsNoTracking()`** for read-only endpoints, project only needed columns with **`.Select(...)`**, and use **`ExecuteUpdateAsync`** for bulk edits.

By default, EF Core snapshots every loaded entity in its `ChangeTracker` so it can detect property changes on `SaveChangesAsync()`. On a read-only `GET /api/drinks` endpoint, that snapshot memory and CPU cost is pure waste.

## Tracked versus `AsNoTracking()` queries

> **Change tracking:** EF Core's internal snapshot mechanism that monitors loaded entities for modifications until `SaveChangesAsync()` persists SQL `UPDATE`/`DELETE` statements.

```flow
q: db.MenuItems LINQ query | translated to SQL @primary
tr: Default (Tracked) | snapshots every row @amber
no: .AsNoTracking() | skips ChangeTracker @green
upd: Load + modify + SaveChangesAsync | tracks edits @blue
read: Read-only DTO / .Select(...) | fastest reads @blue
q -> tr: for edits
q -> no: for HTTP GET reads
tr -> upd: persists changes
no -> read: zero snapshot overhead
```

```csharp
// CafeQueries.cs
var list = await db.MenuItems.AsNoTracking()
    .OrderBy(m => m.Price)
    .Select(m => new { m.Name, m.Price, Category = m.Category!.Name })
    .ToListAsync(ct);

foreach (var x in list)
    Console.WriteLine($"{x.Name} ({x.Category}): ${x.Price:F2}");

int bumped = await db.MenuItems
    .Where(m => m.Name == "Espresso")
    .ExecuteUpdateAsync(s => s.SetProperty(m => m.Price, m => m.Price + 0.25m), ct);

Console.WriteLine($"Updated rows: {bumped}");
```

**Result:**

```text
Espresso (Coffee): $3.00
Oat Latte (Coffee): $4.75
Updated rows: 1
```

Notice `ExecuteUpdateAsync` (and `ExecuteDeleteAsync`) runs one direct SQL `UPDATE`/`DELETE` statement on the database without loading entities into memory first!

> **You might think:** Accessing `item.Category.Name` inside a loop after loading `MenuItems` automatically fetches the category efficiently.
>
> **Actually:** Without `.Select(m => new { ..., Category = m.Category!.Name })` or `.Include(m => m.Category)`, `item.Category` is `null` (or triggers an **N+1 query** per row if lazy loading is enabled). Project exactly the columns you need in `.Select(...)`.

## Try it

**Step 1.** Run the `CafeDbContext` SQLite console app with `AsNoTracking()`, `.Select(...)`, and `ExecuteUpdateAsync` above.

**Step 2.** Log SQL queries by adding `.LogTo(Console.WriteLine, LogLevel.Information)` inside `OnConfiguring` and verify `ExecuteUpdateAsync` issues a single SQL `UPDATE` without a `SELECT` beforehand.

## Common mistakes

- **Calling `.ToList()` before `.Where(...)` on a `DbSet<T>`.** Materializing early (`await db.MenuItems.ToListAsync()` followed by `.Where(...)`) downloads the **entire table** into C# memory instead of filtering in SQL! Keep `.Where`, `.OrderBy`, and `.Select` before `.ToListAsync(ct)`.
- **Editing an `.AsNoTracking()` entity and calling `SaveChangesAsync()`.** EF Core does not track untracked entities, so `SaveChangesAsync()` writes zero SQL updates. Omit `AsNoTracking()` when modifying a single loaded entity.
- **Forgetting `CancellationToken` on `ToListAsync(ct)` and `SaveChangesAsync(ct)`.** Forward `ct` so cancelled HTTP requests abort slow database queries cleanly.

## Recap

- Add `.AsNoTracking()` to read-only EF Core queries to skip `ChangeTracker` snapshots.
- Project only required fields with `.Select(...)` (or use `.Include(...)` when loading full entities with navigation properties) to prevent `null` navigations and N+1 queries.
- Keep `.Where`, `.OrderBy`, and `.Select` before `.ToListAsync(ct)` so filtering runs in SQL, not C# memory.
- Use `ExecuteUpdateAsync` / `ExecuteDeleteAsync` for fast set-based SQL updates and deletes without loading rows.

**You have finished chapter 18.** Next, chapter 19 dives into low-allocation `Span<T>` in C# 14 and diagnosing tricky production stack traces.
