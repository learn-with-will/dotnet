---
slug: migrations-and-database-updates
title: "Database Migrations and Schema Updates"
topic: web-api-and-efcore
kind: tool
summary: "Evolve database schemas safely using EF Core migrations via dotnet ef migrations add and database update."
tags:
  - migrations
  - schema
  - cli
  - efcore
related:
  - efcore-dbcontext-and-dbset
  - configuring-entities-and-relationships
  - querying-and-tracking-with-efcore
---

> **In one line:** EF Core Migrations generate incremental C# schema scripts to safely evolve databases over time.

## The idea

As an application evolves, domain models change: you add new entity classes, rename columns, or introduce new foreign key relationships.

**EF Core Migrations** provide a structured, version-controlled way to evolve your database schema in step with your C# code. Instead of manually writing error-prone SQL DDL scripts, the EF Core CLI compares your current C# model against a stored snapshot and generates a new migration file containing the exact C# instructions to apply and roll back changes.

The migrations lifecycle uses the `dotnet ef` CLI tool:
1. Edit C# entities or `DbContext`.
2. Generate migration: `dotnet ef migrations add <MigrationName>`.
3. Apply to database: `dotnet ef database update`.

| CLI Command | Action Performed | Artifact Created |
|---|---|---|
| `dotnet ef migrations add Initial` | Compares model to snapshot | Generates `Migrations/xxxx_Initial.cs` |
| `dotnet ef database update` | Applies pending migrations to DB | Updates tables and `__EFMigrationsHistory` |
| `dotnet ef migrations script` | Generates raw SQL script | Production deployment SQL script |
| `dotnet ef migrations remove` | Deletes the last unapplied migration | Reverts migration file |

> **Note:** The target database tracks applied migrations in a special table called `__EFMigrationsHistory`. When `database update` runs, it only applies migrations that have not yet been recorded in that table.

## See it

Generate and inspect an EF Core migration:

```bash
# 1. Install the EF Core command line tool globally (one-time setup)
dotnet tool install --global dotnet-ef

# 2. Add an initial migration after defining entities
dotnet ef migrations add InitialCreate

# 3. Apply the migration to update the local database schema
dotnet ef database update
```

EF Core generates a migration class with `Up` (apply) and `Down` (revert) methods:

```csharp
public partial class InitialCreate : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "Products",
            columns: table => new
            {
                Id = table.Column<int>(type: "INTEGER", nullable: false)
                    .Annotation("Sqlite:Autoincrement", true),
                Name = table.Column<string>(type: "TEXT", maxLength: 200, nullable: false),
                Price = table.Column<decimal>(type: "TEXT", nullable: false)
            },
            constraints: table => { table.PrimaryKey("PK_Products", x => x.Id); });
    }

    protected override void Down(MigrationBuilder migrationBuilder) =>
        migrationBuilder.DropTable(name: "Products");
}
```

## Go deeper

In enterprise production CI/CD pipelines, you should **never** run `dotnet ef database update` or `dbContext.Database.Migrate()` directly from web server processes upon startup. Instead, run `dotnet ef migrations script --idempotent` during your build pipeline to generate a reviewed, versioned SQL script that database administrators execute during maintenance windows.

## Watch out

- Always review the generated migration code in Up() before applying it to verify it does not drop columns containing production data.
- Install Microsoft.EntityFrameworkCore.Design in your project to enable CLI migration tooling.

## Remember

- EF Core Migrations generate version-controlled C# scripts reflecting domain model changes.
- dotnet ef migrations add scaffolds new migration scripts.
- dotnet ef database update applies pending migrations to the database.
