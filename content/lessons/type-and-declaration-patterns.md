---
slug: type-and-declaration-patterns
title: "Type Testing and Declaration Patterns"
topic: structs-records-patterns
kind: technique
summary: "Inspect runtime types and extract typed variables safely using the is operator and declaration patterns."
tags:
  - pattern-matching
  - is-operator
  - type-testing
  - patterns
related:
  - enums-and-flags
  - property-and-relational-patterns
  - switch-expressions-and-when-guards
---

> **In one line:** Type and declaration patterns test an object type and assign it to a typed variable in a single expression.

## The idea

Historically in C#, checking and casting an object required awkward two-step code: checking `if (obj is Employee)` followed by an explicit cast `Employee emp = (Employee)obj;`, or using `as` followed by a null check.

Modern C# combines type inspection and cast assignment into a single **declaration pattern** using the **`is`** operator:
`if (obj is Employee emp)`

If `obj` is of type `Employee` (or a derived subclass) and not null:
1. The condition evaluates to `true`.
2. A new local variable `emp` of type `Employee` is assigned and available immediately in the block.
3. If `obj` is null or of a different type, the expression evaluates to `false` without throwing an exception.

| Pattern | Syntax | Meaning |
|---|---|---|
| **Constant Pattern** | `x is null` or `x is 100` | Checks equality against a constant |
| **Type Pattern** | `x is string` | Tests runtime type without assignment |
| **Declaration Pattern** | `x is string s` | Tests type and assigns to variable `s` |
| **Negated Pattern** | `x is not null` | Negated pattern matching using `not` |

> **Tip:** Use `x is not null` instead of `x != null`. The `is not null` pattern is completely immune to custom `==` operator overloads that could produce false results or throw errors.

## See it

Inspect types safely with declaration patterns:

```csharp
public static void ProcessItem(object item)
{
    // Type test and variable assignment in one expression
    if (item is string text)
    {
        Console.WriteLine($"String of length {text.Length}: {text.ToUpper()}");
    }
    else if (item is int number)
    {
        Console.WriteLine($"Integer squared: {number * number}");
    }
    else if (item is null)
    {
        Console.WriteLine("Item is null.");
    }
}

ProcessItem("dotnet");
ProcessItem(7);
```

Variables `text` and `number` are strictly typed within their respective `if` scopes.

## Go deeper

The scope of a pattern variable declared with `is` extends beyond the `if` block. If the pattern appears in an expression that guards execution (e.g. `if (!(item is string s)) return;`), the variable `s` remains in scope and usable for the remainder of the enclosing method because the compiler knows execution can only reach subsequent lines if the pattern matched!

## Watch out

- Avoid older (Type)obj casts when type is uncertain; always use pattern matching with is.
- Remember that is null is safer than == null because it bypasses user-overloaded == operators.

## Remember

- Declaration patterns test types and create typed local variables in one step.
- The expression if (obj is Type t) handles type testing and null safety automatically.
- Use is not null for reliable null checks that ignore overloaded operators.
