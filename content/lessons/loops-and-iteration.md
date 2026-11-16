---
slug: loops-and-iteration
title: "Loops and Iteration Statements"
topic: syntax-and-types
kind: technique
summary: "Repeat logic using while, do-while, counted for loops, and enumerating foreach statements."
tags:
  - loops
  - for
  - foreach
  - while
related:
  - switch-statements-and-expressions
  - if-else-and-ternary
  - fixed-size-arrays
---

> **In one line:** Iterate over sequences and repeat operations using while, do-while, for, and foreach loops.

## The idea

C# provides four distinct loop constructs tailored for different repetition requirements:
- **`for` Loop**: Best when you know the number of iterations in advance or need index-based array access.
- **`foreach` Loop**: The idiomatic, safest way to iterate over any collection implementing `IEnumerable<T>`.
- **`while` Loop**: Repeats as long as a boolean condition remains true; checks condition *before* the first pass.
- **`do-while` Loop**: Repeats while a condition is true, but checks *after* the body, guaranteeing at least one execution.

| Loop | Condition Check | Guaranteed Runs | Best For |
|---|---|---|---|
| `for` | Before each iteration | 0 or more | Known iteration counts, indexed array manipulation |
| `foreach` | Handled by enumerator | 0 or more | Clean, safe reading of collection items |
| `while` | Before each iteration | 0 or more | Repeating until an external state changes |
| `do-while` | After each iteration | At least 1 | Interactive prompts, retry logic |

> **Tip:** Use `break` to terminate a loop immediately, and `continue` to skip the remainder of the current iteration and jump to the next pass.

## See it

Compare a counted `for` loop with a clean `foreach` loop:

```csharp
string[] languages = ["C#", "F#", "TypeScript"];

// Index-based counted for loop
for (int i = 0; i < languages.Length; i++)
{
    Console.WriteLine($"Index {i}: {languages[i]}");
}

// Idiomatic collection traversal with foreach
foreach (string lang in languages)
{
    Console.WriteLine($"Language: {lang}");
}
```

The `foreach` loop protects against off-by-one index boundary errors.

## Go deeper

The `foreach` statement is not hardcoded to an interface; the C# compiler uses pattern-based iteration. Any type that defines a public parameterless `GetEnumerator()` method returning an object with a `bool MoveNext()` method and a `Current` property can be used in a `foreach` loop. This allows custom high-performance types (like `Span<T>`) to achieve zero-allocation iterations.

Static typing in C# provides rigorous memory safety by guaranteeing that data representations conform strictly to declared types before execution begins. When expressions are evaluated, the C# compiler validates variable lifetimes, prevents invalid conversions, and generates compact IL byte streams. By combining static typing with zero-cost abstractions, .NET applications maintain high runtime throughput without compromising programmer productivity or architectural clarity.

## Watch out

- Never mutate (add or remove items from) a List or Dictionary while iterating through it with foreach; this throws an InvalidOperationException.
- Remember that do-while loops always execute at least once, even if the condition is false initially.

## Remember

- for loops are ideal for counted, index-based iterations.
- foreach is the standard, safest idiom for traversing collections.
- do-while guarantees at least one execution pass before testing the condition.
