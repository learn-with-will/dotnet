---
slug: efcore-migrations
title: "Migrations and schema evolution"
topic: ef-core
kind: task
summary: "Generate versioned schema changes with dotnet ef migrations add, apply them locally with database update, and generate production SQL scripts."
goal: "Install dotnet-ef, generate and review EF Core migrations, and ship safe schema updates to production."
requires: [efcore-models-and-dbcontext]
aliases: [migrations-and-database-updates]
api: ["dotnet ef migrations add", "dotnet ef database update", "--idempotent"]
tags: [ef-core, migrations, database, cli]
related: [efcore-models-and-dbcontext, efcore-querying-and-tracking]
---
## Why you need it

> **Key idea:** **EF Core migrations** track schema changes in versioned C# files so adding a column updates existing tables without wiping Corner Café's live order data.

During early prototyping, `Database.EnsureCreatedAsync()` creates tables from scratch—but it cannot update an existing database when you add `IsIced` or `Calories` to `MenuItem` next week.

## Creating and applying migrations

> **Migration:** a pair of generated C# methods (`Up` and `Down`) capturing an incremental database schema change plus an updated model snapshot.

Install the `dotnet-ef` CLI tool (`-v 10.0.*` matching your SDK) and add `Microsoft.EntityFrameworkCore.Design` (`-v 10.0.*`) to the project containing your `DbContext`:

```bash
dotnet tool install --global dotnet-ef --version 10.0.*
dotnet add package Microsoft.EntityFrameworkCore.Design -v 10.0.*
dotnet ef migrations add InitialCreate
dotnet ef database update
```

Every time you edit an entity property or Fluent API rule, generate a descriptive migration (`dotnet ef migrations add AddDrinkCalories`) and **inspect the generated `Up()` method** before running `dotnet ef database update`.

## Production deployments: SQL scripts over startup auto-migrate

> **You might think:** Calling `await db.Database.MigrateAsync()` inside `Program.cs` on startup is always the cleanest production strategy.
>
> **Actually:** When multiple app containers boot simultaneously, concurrent `MigrateAsync()` calls can race, or the runtime DB user may lack DDL (`ALTER TABLE`) permissions. Generate an **idempotent SQL script** in CI/CD and apply it during deployment:

```bash
dotnet ef migrations script --idempotent -o migrate.sql
```

| Command | Purpose | When to run |
|---|---|---|
| `dotnet ef migrations add <Name>` | Generates `Up`/`Down` C# migration | After editing entities or `OnModelCreating` |
| `dotnet ef database update` | Applies pending migrations to dev DB | Locally during development |
| `dotnet ef migrations remove` | Deletes the last unapplied migration | Before pushing if you spotted a mistake |
| `dotnet ef migrations script --idempotent` | Outputs safe re-runnable SQL | CI/CD production deployment pipelines |

## Try it

**Step 1.** In a console/web project with `CafeDbContext` and `Microsoft.EntityFrameworkCore.Sqlite` + `Design`, run `dotnet ef migrations add InitialCreate`.

**Step 2.** Open the generated `Migrations/*_InitialCreate.cs` file and verify `MaxLength: 80` and `Price` precision appear in `CreateTable(...)`.

## Common mistakes

- **Deleting files inside `Migrations/` by hand.** Removing a migration file manually breaks `ModelSnapshot.cs`. Always run `dotnet ef migrations remove` (if unapplied) or add a new compensating migration.
- **Mixing `EnsureCreatedAsync()` with migrations.** `EnsureCreatedAsync()` skips the `__EFMigrationsHistory` table, causing later `MigrateAsync()` or `database update` calls to fail on already-existing tables.
- **Ignoring destructive migration warnings.** Renaming a column sometimes scaffolds `DropColumn` + `AddColumn` (which loses data); inspect `Up()` and swap in `RenameColumn` when needed.

## Recap

- Install `dotnet-ef` + `Microsoft.EntityFrameworkCore.Design` (`10.0.*` for .NET 10) to manage schema evolution.
- Use `dotnet ef migrations add <Name>` and always review the generated `Up()` code before applying.
- Never mix `EnsureCreatedAsync()` with migrations on the same database.
- Prefer `dotnet ef migrations script --idempotent` (or migration bundles) in multi-instance production pipelines.

**You now know how EF Core migrations work.** Next, lesson 18.3 writes fast read and bulk-update queries with `AsNoTracking()`, projections, and `ExecuteUpdateAsync`.
