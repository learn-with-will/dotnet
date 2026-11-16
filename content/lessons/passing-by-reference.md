---
slug: passing-by-reference
title: "Passing by Reference with ref, out, and in"
topic: methods-and-strings
kind: technique
summary: "Control argument mutability and return multiple outputs with ref, out, and in parameter modifiers."
tags:
  - ref
  - out
  - in
  - parameters
related:
  - method-declaration-and-returns
  - optional-and-named-arguments
  - method-overloading-and-expression-bodied
---

> **In one line:** Pass variables by reference using ref (read-write), out (output only), and in (read-only reference).

## The idea

By default in C#, arguments are passed **by value**: the method receives a copy of the argument. If the parameter is a value type, mutating it inside the method has zero effect on the caller's variable.

To allow a method to directly mutate the caller's variable or return multiple results, C# provides three reference parameter modifiers:
- **`ref`**: Pass by reference. The variable must be initialized *before* calling the method. The method can read and modify it.
- **`out`**: Output only. The variable does not need initialization before the call, but the method *must* assign a value before returning. Commonly used in `TryParse` patterns.
- **`in`**: Pass by reference for performance, but as a read-only parameter. The method cannot modify the variable. Ideal for passing large structs without copying memory.

| Modifier | Must be initialized before call? | Must be assigned by method? | Can method mutate it? |
|---|---|---|---|
| (default) | Yes | No | Modifies local copy only |
| `ref` | Yes | No | Yes (modifies caller's variable) |
| `out` | No | Yes (mandatory) | Yes (assigns caller's variable) |
| `in` | Yes | No | No (read-only reference) |

> **Tip:** You can declare `out` variables directly inline within the method call: `int.TryParse(input, out int result)`.

## See it

Observe `ref` and `out` parameter modifiers:

```csharp
// ref: swaps the values of two variables directly
public static void Swap(ref int x, ref int y)
{
    int temp = x;
    x = y;
    y = temp;
}

// out: divides and returns both quotient and remainder
public static bool Divide(int dividend, int divisor, out int quotient, out int remainder)
{
    if (divisor == 0)
    {
        quotient = 0;
        remainder = 0;
        return false;
    }
    quotient = dividend / divisor;
    remainder = dividend % divisor;
    return true;
}
```

Both caller and method must explicitly include the keyword (`ref` or `out`) at the call site.

## Go deeper

The `in` parameter modifier was introduced to optimize high-performance graphics and game development. Passing a 64-byte custom struct by value copies all 64 bytes onto the stack for every method call. Passing it with `in` passes an 8-byte memory pointer while the compiler strictly forbids modifications to its fields, achieving the speed of pointer pass-by-reference with the safety of immutability.

## Watch out

- Both the method definition and the call site must explicitly specify ref or out.
- A method with an out parameter must assign a value to it before returning, otherwise a compiler error occurs.

## Remember

- By default, method arguments are passed by value, copying data.
- ref allows read-write access to the caller variable; out requires the method to assign a return value.
- in passes references as read-only, avoiding copying overhead for large value types.
