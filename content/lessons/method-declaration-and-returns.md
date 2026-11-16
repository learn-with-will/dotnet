---
slug: method-declaration-and-returns
title: "Method Declarations and Return Values"
topic: methods-and-strings
kind: concept
summary: "Encapsulate executable behavior into reusable methods with typed inputs and return values."
tags:
  - methods
  - parameters
  - return-types
  - encapsulation
related:
  - optional-and-named-arguments
  - passing-by-reference
  - method-overloading-and-expression-bodied
---

> **In one line:** Methods package reusable behavior into callable blocks with explicit parameter contracts and return types.

## The idea

Methods are the primary mechanism in C# for structuring and reusing behavioral logic. A method signature declares its accessibility, return type, name, and input parameters.

Key concepts in method design:
- **Parameters vs Arguments**: A *parameter* is the variable declared in the method definition. An *argument* is the actual value passed into the method when called.
- **Return Type**: The type of value returned to the caller. If a method performs work without producing a value, its return type is declared as **`void`**.
- **Scope**: Local variables declared inside a method exist only during the method execution and cannot be accessed externally.

| Signature Component | Purpose | Example |
|---|---|---|
| **Access Modifier** | Specifies visibility | `public`, `private`, `internal` |
| **Return Type** | Type of value returned | `int`, `string`, `void` |
| **Method Name** | PascalCase identifier | `CalculateTotal` |
| **Parameter List** | Typed inputs | `(decimal price, int quantity)` |

> **Note:** By standard C# naming conventions, method names always use **PascalCase** (e.g. `FormatReport`, `SendEmail`).

## See it

Declare and invoke a method that calculates line item totals:

```csharp
public static class OrderService
{
    // Method declaration with parameters and return type
    public static decimal CalculateSubtotal(decimal unitPrice, int quantity)
    {
        if (quantity < 0)
        {
            throw new ArgumentOutOfRangeException(nameof(quantity), "Must be positive.");
        }

        return unitPrice * quantity;
    }
}

// Caller passing arguments
decimal total = OrderService.CalculateSubtotal(19.99m, 3);
Console.WriteLine($"Total: {total:C}");
```

The method enforces validation guards before computing and returning the monetary result.

## Go deeper

C# supports **local functions**â€”methods declared directly inside the body of another method. Local functions are private to their containing method and can access its local variables. They are ideal for isolating complex helper logic, recursive algorithms, or argument validation in iterator and async methods without polluting the enclosing class.

Efficient method invocation and text management are central to developing high-performance .NET applications. Memory management in text processing requires constant attention to allocation patterns and character encodings. By combining immutable strings for thread-safe read operations with specialized allocation-free buffers for high-frequency modifications, developers prevent garbage collection pressure while maintaining expressive and readable codebase structures.

## Watch out

- Do not confuse parameters (defined in signature) with arguments (supplied during invocation).
- Methods with non-void return types must return a value along every possible code execution path.

## Remember

- Methods encapsulate reusable application logic with strict parameter and return contracts.
- Use void as the return type for methods that perform side effects without returning a value.
- Follow PascalCase conventions for all C# method identifiers.
