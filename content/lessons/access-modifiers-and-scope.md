---
slug: access-modifiers-and-scope
title: "Access Modifiers and Member Visibility"
topic: collections-and-classes
kind: concept
summary: "Protect architectural boundaries with public, private, internal, protected, and file modifiers."
tags:
  - access-modifiers
  - visibility
  - encapsulation
  - architecture
related:
  - classes-fields-and-properties
  - constructors-and-initializers
  - static-members-and-classes
---

> **In one line:** Access modifiers control the visibility and accessibility of classes and members across assemblies.

## The idea

To maintain modular architecture, software must hide implementation details while exposing stable public contracts. C# provides five primary **access modifiers** to enforce access boundaries:

- **`public`**: Accessible from anywhere in the current project and any external assembly referencing it.
- **`private`**: Accessible only inside the body of the declaring class or struct. The default modifier for class members.
- **`internal`**: Accessible from any file inside the *same assembly* (`.dll`), but completely hidden from outside assemblies. The default for top-level classes.
- **`protected`**: Accessible inside the declaring class and any class derived from it through inheritance.
- **`file`**: Introduced in modern C#, limits class visibility strictly to the current source code file. Ideal for source generators.

| Modifier | Current Class | Derived Class | Same Assembly | Outside Assembly |
|---|---|---|---|---|
| `public` | Yes | Yes | Yes | Yes |
| `internal` | Yes | Yes | Yes | No |
| `protected` | Yes | Yes | If derived | If derived |
| `private` | Yes | No | No | No |
| `file` | Yes (current file only) | No | No | No |

> **Tip:** You can combine `protected internal` (accessible in the same assembly OR derived classes) or `private protected` (accessible in derived classes only within the same assembly).

## See it

Establish clean boundaries between public contracts and internal implementations:

```csharp
// Public API accessible to any consuming library
public class PaymentGateway
{
    // Public method
    public void ProcessPayment(decimal amount)
    {
        ValidateSecurityToken();
        ExecuteTransaction(amount);
    }

    // Internal helper: shared across our library, hidden from outside users
    internal void ValidateSecurityToken() => Console.WriteLine("Token verified.");

    // Private method: strictly internal to PaymentGateway
    private void ExecuteTransaction(decimal amount) =>
        Console.WriteLine($"Transacting {amount:C}");
}
```

External callers only see `ProcessPayment`, hiding internal security checks.

## Go deeper

If you need your unit test project to test `internal` classes and methods, you do not have to make them `public`. You can declare `[assembly: InternalsVisibleTo("MyProject.Tests")]` in your project file or an assembly attribute. This grants your test assembly full access to internal members while keeping them private from the outside world.

## Watch out

- Top-level classes default to internal, not public; if other projects need to use your class, explicitly mark it public.
- A method cannot be more accessible than its parameter types or return type; exposing an internal type from a public method causes CS0051.

## Remember

- public exposes members globally; private restricts them to the containing type.
- internal limits accessibility to the containing assembly (.dll).
- Use InternalsVisibleTo to expose internal types to unit test projects without making them public.
