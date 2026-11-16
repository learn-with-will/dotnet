---
slug: configuring-entities-and-relationships
title: "Configuring Entities with Fluent API"
topic: web-api-and-efcore
kind: technique
summary: "Define column constraints, composite keys, and entity relationships using Fluent API in OnModelCreating."
tags:
  - efcore
  - fluent-api
  - relationships
  - foreign-keys
related:
  - efcore-dbcontext-and-dbset
  - migrations-and-database-updates
  - querying-and-tracking-with-efcore
---

> **In one line:** Configure table schemas, column constraints, and foreign key relationships using the Fluent API in OnModelCreating.

## The idea

While EF Core conventions handle basic table and primary key mappings automatically, real-world database schemas require explicit constraints: maximum string lengths, required foreign keys, unique indexes, and cascading deletes.

C# provides two ways to configure entities:
1. **Data Annotations**: Attributes placed directly on entity properties (e.g. `[Required]`, `[MaxLength(100)]`).
2. **The Fluent API**: Code written inside the **`OnModelCreating(ModelBuilder)`** method of your `DbContext`. The Fluent API is vastly more powerful, keeps entity models clean of database attributes, and handles complex relationships (one-to-many, many-to-many, composite keys).

| Configuration | Data Annotation | Fluent API Equivalent |
|---|---|---|
| **Max Length** | `[MaxLength(100)]` | `entity.Property(e => e.Name).HasMaxLength(100);` |
| **Required Column** | `[Required]` | `entity.Property(e => e.Name).IsRequired();` |
| **Unique Index** | `[Index(IsUnique=true)]` | `entity.HasIndex(e => e.Email).IsUnique();` |
| **Relationships** | N/A (partial) | `entity.HasOne(...).WithMany(...).HasForeignKey(...);` |

> **Tip:** The Fluent API takes precedence over Data Annotations and default conventions, making it the preferred approach in domain-driven architectures.

## See it

Define related domain models with navigation properties:

```csharp
public class Author
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public List<Book> Books { get; set; } = [];
}

public class Book
{
    public int Id { get; set; }
    public string Title { get; set; } = "";
    public int AuthorId { get; set; }
    public Author? Author { get; set; }
}
```

Configure constraints and relationships in OnModelCreating:

```csharp
public class LibraryDbContext : DbContext
{
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Book>(entity =>
        {
            entity.Property(b => b.Title).IsRequired().HasMaxLength(200);
            entity.HasOne(b => b.Author)
                  .WithMany(a => a.Books)
                  .HasForeignKey(b => b.AuthorId)
                  .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
```

## Go deeper

In many-to-many relationships (e.g. `Student` and `Course`), modern EF Core can manage the hidden junction join table automatically. If both entities declare collection navigation properties (`List<Course>` and `List<Student>`), EF Core synthesizes the junction table and manages join insertions behind the scenes!

## Watch out

- Failing to configure string length constraints causes EF Core to map strings to unlimited nvarchar(max) or text columns.
- Be deliberate with OnDelete(DeleteBehavior.Cascade); cascading deletes can delete thousands of child records unintentionally.

## Remember

- The Fluent API in OnModelCreating provides full control over database schema mappings.
- Configure column constraints (lengths, required, indexes) to enforce database integrity.
- Define one-to-many and many-to-many relationships using HasOne/WithMany and HasMany/WithMany.
