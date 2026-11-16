---
slug: constructors-and-initializers
title: "Constructors and Object Initializers"
topic: collections-and-classes
kind: technique
summary: "Ensure object validity upon instantiation using standard constructors, primary constructors, and initializers."
tags:
  - constructors
  - primary-constructors
  - instantiation
  - initializers
related:
  - classes-fields-and-properties
  - static-members-and-classes
  - access-modifiers-and-scope
---

> **In one line:** Constructors guarantee that objects are instantiated in a valid, initialized state.

## The idea

When an object is created with `new`, its **constructor** executes immediately to initialize state and enforce prerequisites. If you do not define a constructor, C# provides a default public parameterless constructor that initializes all fields to zero or null.

Modern C# offers multiple constructor patterns:
1. **Standard Constructors**: Explicit methods matching the class name that execute initialization and validation logic.
2. **Primary Constructors**: Declared directly in the class header (`public class User(string name)`), making parameters available throughout the entire class body.
3. **Object Initializers**: Syntax (`new User { Email = "..." }`) that assigns accessible properties directly during instantiation without requiring multiple constructor overloads.
4. **Required Properties**: The `required` modifier forces callers using object initializers to provide specific properties upon creation.

| Construct | Syntax | Key Benefit |
|---|---|---|
| **Standard Constructor** | `public User(string id) { Id = id; }` | Multi-line validation guards |
| **Primary Constructor** | `public class User(string id, string name)` | Zero boilerplate field assignment |
| **Object Initializer** | `new Product { Name = "Keyboard", Price = 49m }` | Flexible property configuration |
| **Required Member** | `public required string SKU { get; init; }` | Enforced initialization at compile time |

> **Tip:** Combine `required` and `init` properties to build flexible, immutable data objects without writing tedious constructor overloads.

## See it

Compare primary constructors with required property initializers:

```csharp
// Modern C# primary constructor: concise class definition
public class Customer(string id, string email)
{
    public string Id { get; } = id;
    public string Email { get; set; } = email;

    public void Notify(string message) =>
        Console.WriteLine($"Sending '{message}' to {Email}");
}

// Model utilizing required properties
public class Order
{
    public required string OrderId { get; init; }
    public required decimal TotalAmount { get; init; }
}

// Usage
var customer = new Customer("C-101", "dev@example.com");
var order = new Order { OrderId = "ORD-99", TotalAmount = 150m };
```

The compiler flags an error if a caller omits any `required` property during object initialization.

## Go deeper

Constructors can chain to other constructors in the same class using the `: this(...)` syntax, or invoke base class constructors using `: base(...)`. Chaining consolidates validation logic into a single primary constructor, preventing duplicated validation rules across multiple overloads.

## Watch out

- Once you define any custom constructor with parameters, the compiler no longer generates the default parameterless constructor.
- Primary constructor parameters are not stored as public properties automatically; you must expose them explicitly if callers need access.

## Remember

- Constructors guarantee that new objects begin life in a valid state.
- Primary constructors define parameters directly in the class declaration header.
- The required modifier forces callers to initialize essential properties during object creation.
