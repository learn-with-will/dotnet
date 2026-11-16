---
slug: static-members-and-classes
title: "Static Members and Static Classes"
topic: collections-and-classes
kind: concept
summary: "Define state and functionality that belongs to the type itself rather than individual instances."
tags:
  - static
  - singletons
  - utilities
  - types
related:
  - classes-fields-and-properties
  - constructors-and-initializers
  - access-modifiers-and-scope
---

> **In one line:** Static members belong to the class itself rather than any instance, and static classes cannot be instantiated.

## The idea

By default, class members (fields, properties, methods) are **instance members**: each created object holds its own independent copy.

Applying the **`static`** keyword alters this behavior:
- **Static Members**: Belong to the class itself. Only one copy exists in memory, shared across the entire application process. You access them using the class name (e.g. `Math.Sqrt(25)`).
- **Static Classes**: A class declared with `static` can contain *only* static members and cannot be instantiated with `new`. It cannot inherit or be inherited from. Static classes are ideal for utility functions and extension methods.

| Feature | Instance Class / Member | Static Class / Member |
|---|---|---|
| **Access Via** | Object reference (`order.Print()`) | Type name directly (`OrderHelper.Print()`) |
| **Instantiation** | Created with `new` | Cannot be instantiated |
| **Memory** | Allocated per instance on heap | Allocated once when class is first referenced |
| **Typical Use** | Domain entities, stateful models | Helper functions, math constants, extension methods |

> **Watch out:** Be cautious with mutable `static` fields (like static lists or counters). Because static state is shared globally across all threads, concurrent updates introduce severe race conditions unless protected by locks.

## See it

Declare and consume a static utility class:

```csharp
public static class TemperatureConverter
{
    // Static constant
    public const double AbsoluteZeroCelsius = -273.15;

    // Static method
    public static double CelsiusToFahrenheit(double celsius)
    {
        return (celsius * 9 / 5) + 32;
    }
}

// Access directly through type name without instantiating
double fahr = TemperatureConverter.CelsiusToFahrenheit(100);
Console.WriteLine($"100C in Fahrenheit: {fahr}F");
```

Static classes act as organized containers for stateless procedural logic.

## Go deeper

Classes can also declare a **static constructor** (`static MyClass() { ... }`). A static constructor executes exactly once automatically before the first instance is created or any static member is referenced. It is parameterless, has no access modifiers, and cannot be called manually, making it the ideal place to load static configuration or initialize complex static tables.

## Watch out

- Static methods cannot access instance fields (this) because static methods run without any object instance context.
- Avoid global mutable static state; it complicates unit testing, leaks memory, and creates multithreading concurrency bugs.

## Remember

- Static members belong to the type itself and are shared globally across all instances.
- Static classes cannot be instantiated and contain only static members.
- Access static members using the class name directly (e.g. Math.Round).
