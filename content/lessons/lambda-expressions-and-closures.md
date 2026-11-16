---
slug: lambda-expressions-and-closures
title: "Lambda Expressions and Closures"
topic: generics-and-delegates
kind: technique
summary: "Write inline anonymous functions and capture surrounding outer scope variables through closures."
tags:
  - lambdas
  - closures
  - anonymous-functions
  - functional
related:
  - delegates-as-type-safe-pointers
  - built-in-action-and-func
  - events-and-eventhandlers
---

> **In one line:** Lambda expressions (=>) provide concise anonymous functions that can capture local outer variables in closures.

## The idea

Instead of declaring a separate named method every time you need a delegate, C# allows you to define inline anonymous functions using **lambda expressions**.

A lambda expression uses the fat arrow operator (`=>`), read as "goes to":
`(input parameters) => expression-or-statement-block`

A crucial capability of lambda expressions is **closures**: a lambda expression can reference and capture local variables from its enclosing outer method. The C# compiler automatically hoists captured variables into a compiler-generated class on the heap so their values remain accessible even after the outer method returns.

| Syntax Form | Example | Notes |
|---|---|---|
| **Single Expression** | `x => x * x` | Parentheses optional for single parameter; implicit return |
| **Multiple Parameters** | `(x, y) => x + y` | Parameters enclosed in parentheses |
| **Statement Block** | `x => { Log(x); return x * 2; }` | Multi-line body enclosed in braces with explicit `return` |
| **Zero Parameters** | `() => Console.WriteLine("Done")` | Empty parentheses required |

> **Watch out:** Be cautious with closures inside loops. Capturing a loop index variable can lead to unexpected values if the delegate executes asynchronously after the loop finishes.

## See it

Demonstrate lambda expressions and variable capture in a closure:

```csharp
public static class FilterEngine
{
    public static List<int> FilterNumbers(List<int> numbers, Func<int, bool> predicate)
    {
        List<int> matches = [];
        foreach (int n in numbers)
        {
            if (predicate(n)) matches.Add(n);
        }
        return matches;
    }
}

int threshold = 15; // Outer local variable

// Lambda expression capturing threshold in a closure
Func<int, bool> isAboveThreshold = n => n > threshold;

List<int> data = [5, 12, 18, 25, 8];
List<int> highNumbers = FilterEngine.FilterNumbers(data, isAboveThreshold);

Console.WriteLine($"Matches: {string.Join(", ", highNumbers)}"); // Outputs: 18, 25
```

The lambda expression captures `threshold` seamlessly from the enclosing scope.

## Go deeper

In modern C#, you can mark a lambda expression with the **`static`** keyword (`static (x, y) => x + y`). A static lambda guarantees that the function does not capture any local variables or instance state from the enclosing scope. This prevents accidental heap allocations, maximizing performance in tight loops and library code.

## Watch out

- Capturing outer variables in closures allocates a compiler-generated class on the heap; use static lambdas when allocation must be avoided.
- Remember that capturing mutable variables captures the variable reference, not a snapshot of its value at declaration time.

## Remember

- Lambda expressions (=>) define inline anonymous functions with minimal syntax.
- Closures capture surrounding variables, extending their lifespan across delegate invocations.
- Use static lambdas to prevent accidental variable capture and eliminate heap allocations.
