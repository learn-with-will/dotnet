---
slug: built-in-action-and-func
title: "Standard Action and Func Delegates"
topic: generics-and-delegates
kind: api
summary: "Use built-in Action and Func generic delegates to avoid declaring redundant custom delegate types."
tags:
  - action
  - func
  - delegates
  - standard-library
related:
  - delegates-as-type-safe-pointers
  - lambda-expressions-and-closures
  - events-and-eventhandlers
---

> **In one line:** Action represents methods that return void, while Func represents methods that return a value.

## The idea

Declaring a custom `delegate` type every time you want to pass a callback creates unnecessary file clutter and type incompatibilities.

To standardize functional programming across the entire platform, the .NET Base Class Library provides two families of generic delegates in the `System` namespace:
- **`Action<T1, T2, ...>`**: Represents a method that takes 0 to 16 parameters and **returns `void`** (performs side effects).
- **`Func<T1, T2, ..., TResult>`**: Represents a method that takes 0 to 16 parameters and **returns a value of type `TResult`**. The final type parameter is *always* the return type.
- **`Predicate<T>`**: An alias for `Func<T, bool>`, representing a method that tests an object and returns a boolean.

| Delegate Signature | Parameters | Return Type | Typical Use Case |
|---|---|---|---|
| `Action` | None | `void` | Fire-and-forget background task |
| `Action<string>` | `string` | `void` | Logging, printing, notifications |
| `Func<int, string>` | `int` | `string` | Formatting, transformations |
| `Func<T, bool>` | `T` | `bool` | Filtering conditions, search criteria |

> **Tip:** Remember that in `Func<T1, T2, TResult>`, the **last** generic argument is always the return type. `Func<int, string>` takes an integer and returns a string.

## See it

Use `Action` and `Func` to build a reusable pipeline processor:

```csharp
public static class Pipeline
{
    // Accepts a transform function (Func) and a logging action (Action)
    public static void ProcessData(string input, Func<string, string> transform, Action<string> logger)
    {
        string result = transform(input);
        logger($"Output: {result}");
    }
}

// Pass logic cleanly using built-in delegates
Func<string, string> cleaner = s => s.Trim().ToUpperInvariant();
Action<string> consoleLogger = msg => Console.WriteLine($"[AUDIT] {msg}");

Pipeline.ProcessData("   sample payload   ", cleaner, consoleLogger);
```

The `Pipeline` class requires zero custom delegate declarations.

## Go deeper

The entire LINQ library (`Where`, `Select`, `OrderBy`, `GroupBy`) is built upon `Func` delegates. For instance, the extension method `Where` has the signature `IEnumerable<T> Where<T>(this IEnumerable<T> source, Func<T, bool> predicate)`. Understanding `Func` unlocks the entire functional ecosystem of .NET.

Generics and functional delegates form the cornerstone of modern reusable C# component design. By parameterizing algorithms across types without incurring boxing overhead, and passing behavioral logic cleanly through standard Action and Func delegates, applications achieve peak computational performance with minimal structural code duplication.

## Watch out

- Do not confuse Action (void return) with Func (mandatory return value).
- Remember that Func must have at least one type parameter representing its return type; parameterless void is Action.

## Remember

- Action represents methods that return void.
- Func represents methods that return a value, with the last type parameter being TResult.
- Standard Action and Func delegates eliminate the need for custom delegate declarations.
