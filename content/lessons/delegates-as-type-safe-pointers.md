---
slug: delegates-as-type-safe-pointers
title: "Delegates as Method Pointers"
topic: generics-and-delegates
kind: concept
summary: "Pass executable logic as first-class parameters using strongly-typed delegate references."
tags:
  - delegates
  - function-pointers
  - methods
  - types
related:
  - built-in-action-and-func
  - lambda-expressions-and-closures
  - events-and-eventhandlers
---

> **In one line:** A delegate is a type-safe object reference that points to one or more methods with matching signatures.

## The idea

In many programming scenarios, you need to pass a method as an argument to another methodâ€”such as passing a filter condition to a search algorithm, or passing a callback to execute upon completion.

In C#, this is accomplished using a **`delegate`**. A delegate is a secure, object-oriented type that holds a reference to a method with a specific parameter list and return type. Unlike C/C++ function pointers, C# delegates are completely type-safe, managed by the CLR, and can reference both static methods and instance methods.

Furthermore, C# delegates are **multicast**: a single delegate variable can hold references to multiple methods, invoking them sequentially when called.

| Feature | C/C++ Function Pointer | C# Delegate |
|---|---|---|
| **Type Safety** | Unchecked memory address | Statically checked by compiler |
| **Instance Methods** | Awkward pointer handling | Captures both method and object instance |
| **Multicast** | Requires manual linked list | Built-in via `+=` and `-=` operators |

> **Tip:** You rarely need to declare custom delegates in modern C#. The Base Class Library provides the generic `Action` and `Func` delegates which cover almost all use cases.

## See it

Declare and invoke a custom delegate:

```csharp
// 1. Declare delegate type specifying signature: (int, int) -> int
public delegate int MathOperation(int a, int b);

public static class Operations
{
    public static int Add(int a, int b) => a + b;
    public static int Multiply(int a, int b) => a * b;
}

// 2. Assign method references to delegate variable
MathOperation op = Operations.Add;
Console.WriteLine($"Add: {op(10, 5)}"); // Outputs: 15

// Reassign to a different method matching signature
op = Operations.Multiply;
Console.WriteLine($"Multiply: {op(10, 5)}"); // Outputs: 50
```

The delegate variable `op` invokes whatever target method it currently points to.

## Go deeper

Every delegate inherits from `System.MulticastDelegate`. When you combine delegates using `op += AnotherMethod`, the runtime constructs an invocation list. Invoking the delegate executes all subscribed methods in order. If the multicast delegate returns a value, the return value of the *last* method in the invocation list is returned to the caller.

Generics and functional delegates form the cornerstone of modern reusable C# component design. By parameterizing algorithms across types without incurring boxing overhead, and passing behavioral logic cleanly through standard Action and Func delegates, applications achieve peak computational performance with minimal structural code duplication.

## Watch out

- Calling a delegate variable that is null throws a NullReferenceException; always invoke safely using op?.Invoke().
- In multicast delegates, if one method throws an unhandled exception, subsequent methods in the invocation list are skipped.

## Remember

- Delegates are type-safe object references pointing to callable methods.
- Delegates can reference both static and instance methods.
- Multicast delegates chain multiple methods together using the += operator.
