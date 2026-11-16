---
slug: value-vs-reference-types
title: "Value Types vs Reference Types"
topic: syntax-and-types
kind: concept
summary: "Value types copy their raw values directly, while reference types copy object memory references."
tags:
  - types
  - value-types
  - reference-types
  - memory
related:
  - built-in-types-and-decimal
  - type-inference-with-var
  - type-conversions-and-casting
---

> **In one line:** Value types copy their actual data upon assignment, while reference types copy an object memory reference.

## The idea

Every type in C# belongs to one of two fundamental categories: **value types** or **reference types**. Understanding the distinction is essential for predicting variable mutation and performance.

When you copy a **value type**, C# copies the raw bytes of data. Mutating the copy has zero impact on the original.
When you copy a **reference type**, C# copies the memory pointer to the object. Both variables now point to the exact same underlying heap object; mutating one mutates what both variables see.

| Category | Typical Types | Assignment Behavior | Equality Default |
|---|---|---|---|
| **Value Types** | `int`, `double`, `bool`, `struct`, `enum` | Copies the actual data value | Compares values field by field |
| **Reference Types** | `string`, `class`, arrays, `object` | Copies the pointer reference | Compares memory address identity |

> **Watch out:** Avoid the simplistic myth that "value types always live on the stack and reference types live on the heap." Microsoft documentation clarifies that value types declared as fields inside a class live on the heap alongside their parent object. The true distinction is **copy-by-value versus copy-the-reference semantics**.

## See it

Observe the difference in assignment behavior:

```csharp
// Value types copy their value independently
int a = 10;
int b = a;
b = 20;
Console.WriteLine(a); // Outputs: 10 (a remains unchanged)

// Reference types copy the memory pointer
int[] listA = [1, 2, 3];
int[] listB = listA;
listB[0] = 99;
Console.WriteLine(listA[0]); // Outputs: 99 (listA was mutated via listB!)
```

Because arrays are reference types, `listA` and `listB` reference the same memory buffer.

## Go deeper

When a value type must be treated as a reference type (for instance, passing an `int` into a parameter of type `object`), the CLR allocates a wrapper object on the heap and copies the value into it. This operation is called **boxing**. Extracting the value back is **unboxing**. Boxing causes heap allocation and GC pressure, which is why generic collections (`List<T>`) were introduced to eliminate boxing entirely.

Static typing in C# provides rigorous memory safety by guaranteeing that data representations conform strictly to declared types before execution begins. When expressions are evaluated, the C# compiler validates variable lifetimes, prevents invalid conversions, and generates compact IL byte streams. By combining static typing with zero-cost abstractions, .NET applications maintain high runtime throughput without compromising programmer productivity or architectural clarity.

## Watch out

- Do not assume modifying an object through an assigned variable creates a separate copy; reference types share state.
- Remember that string is a reference type, but C# treats it with immutable value-like ergonomics.

## Remember

- Value types (primitives, structs) copy their data directly upon assignment.
- Reference types (classes, arrays) copy memory pointers to shared heap objects.
- The difference lies in copy and equality semantics, not stack vs heap storage locations.
