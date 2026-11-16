---
slug: records-and-value-equality
title: "Record Classes and Value Equality"
topic: structs-records-patterns
kind: concept
summary: "Declare concise, immutable data models that provide automatic compiler-generated value equality."
tags:
  - records
  - immutability
  - value-equality
  - dtos
related:
  - structs-and-value-semantics
  - record-structs-and-with-expressions
  - reference-vs-value-equality
---

> **In one line:** Records are classes with compiler-synthesized value-based equality and concise positional syntax.

## The idea

In standard C# classes, equality comparisons (`==` or `Equals`) compare **reference identity**: two variables are equal only if they point to the exact same memory address. Writing a class that compares properties by value requires manually overriding `Equals`, `GetHashCode`, and `ToString`, amounting to dozens of lines of tedious boilerplate.

C# **records** (`record class` or simply `record`) solve this. A record is a reference type that automatically provides **compiler-generated value equality**. Two distinct record instances with identical property values evaluate as equal.

Records are typically declared using **positional syntax**, which automatically creates init-only properties and a deconstructor in a single line.

| Feature | Standard `class` | Modern `record` |
|---|---|---|
| **Equality Check** | Reference equality (memory address) | Value equality (property by property) |
| **Declaration Syntax** | Verbose property definitions | Single-line positional syntax |
| **Immutability** | Mutable by default | Immutable by default (init properties) |
| **ToString()** | Outputs type name (`"MyApp.User"`) | Formatted output (`"User { Id = 1, Name = Alice }"`) |

> **Tip:** Records are the industry standard in .NET for Data Transfer Objects (DTOs), API request/response models, and domain events.

## See it

Declare and compare records using concise positional syntax:

```csharp
// Single-line record declaration with value equality and init properties
public record User(int Id, string Username, string Email);

User userA = new(1, "alex", "alex@example.com");
User userB = new(1, "alex", "alex@example.com");

// Value-based equality check
Console.WriteLine(userA == userB); // True! Properties match

// Clean built-in ToString() formatting
Console.WriteLine(userA); // Outputs: User { Id = 1, Username = alex, Email = alex@example.com }
```

Even though `userA` and `userB` are two separate heap objects, `==` returns `true` because their values match.

## Go deeper

Positional records also synthesize a `Deconstruct` method. This allows you to unpack a record directly into local tuple variables: `var (id, name, email) = userA;`. Furthermore, records support inheritance, meaning a record can inherit from another record (`public record Admin(int Id, string Name, string Role) : User(Id, Name, "");`).

Modern C# unifies high-performance memory efficiency with expressive data modeling through immutable records, stack-allocated structs, and pattern matching. By inspecting data shapes declaratively and preserving value semantics across architectural layers, developers eliminate defensive copying and ensure deterministic equality comparisons across distributed services.

Modern C# unifies high-performance memory efficiency with expressive data modeling through immutable records, stack-allocated structs, and pattern matching. By inspecting data shapes declaratively and preserving value semantics across architectural layers, developers eliminate defensive copying and ensure deterministic equality comparisons across distributed services.

## Watch out

- record (without struct) is a reference type on the heap; do not assume it is a value type.
- While you can declare mutable records with regular get/set properties, records are intended to be immutable data containers.

## Remember

- Records provide compiler-synthesized value equality out of the box.
- Positional syntax declares constructor, init properties, and deconstructors in one line.
- Records provide readable formatted ToString() outputs for easy debugging and logging.
