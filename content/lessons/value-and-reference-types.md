---
slug: value-and-reference-types
title: "Value types and reference types"
topic: types-and-variables
kind: concept
summary: "Understand copy-by-value semantics for structs and enums versus shared-reference semantics for classes, arrays, and strings."
goal: "Predict how assignment and mutation behave for value types versus reference types without falling for memory myths."
requires: [built-in-types]
aliases: [value-vs-reference-types]
api: ["struct", "class", "enum"]
tags: [types, memory, value-types, reference-types]
related: [built-in-types, structs-and-readonly]
---
## Why you need it

> **Key idea:** Copying a **value type** duplicates the data, while copying a **reference type** shares the same underlying object.

Suppose a barista copies yesterday's cup count and edits today's count. Yesterday's total stays unchanged.

Now suppose she copies a list of café drinks and changes the first item. Suddenly both variables show the new drink! Knowing why prevents silent data-corruption bugs.

## Value types versus reference types

> **Value type:** a type (`struct` or `enum`, including `int`, `decimal`, `bool`, and `char`) whose variable holds its data directly and copies that data on assignment.

> **Reference type:** a type (`class`, `record` class, `interface`, array, or `string`) whose variable holds a reference pointing to an object in memory.

| Category | Examples | What assignment `b = a` copies |
|---|---|---|
| **Value types** | `int`, `decimal`, `bool`, `char`, `struct`, `enum` | A full independent copy of the value |
| **Reference types** | `class`, `string`, arrays (`string[]`), `List<T>` | Only the reference (pointer) to the same object |

Step through how `b = a` and `order2 = order1` behave side by side:

```flow
@steps
a1: int a = 5 | holds 5 @primary
b1: int b = a | copies 5 @blue
b2: b = 10 | a stays 5 @green
o1: order1 | points to array @primary
arr: ["Espresso", "Latte"] | shared array @amber
o2: order2 = order1 | points to same array @red
a1 -> b1: copies data
= Value type assignment creates a separate copy of the number 5.
b1 -> b2: mutates b
= Changing b to 10 leaves a untouched at 5.
o1 -> arr: references
= order1 stores a reference to the array object.
o2 -> arr: shares reference
= order2 copies the reference, so editing order2[0] also changes order1[0].
```

```csharp
// Program.cs
int a = 5;
int b = a;
b = 10;
Console.WriteLine($"Value types: a={a}, b={b}");

string[] order1 = ["Espresso", "Latte"];
string[] order2 = order1;
order2[0] = "Mocha";
Console.WriteLine($"Reference types: order1[0]={order1[0]}, order2[0]={order2[0]}");
```

**Result:**

```text
Value types: a=5, b=10
Reference types: order1[0]=Mocha, order2[0]=Mocha
```

## Clearing up the stack-versus-heap myth

> **You might think:** Value types always live on the stack, and reference types always live on the heap.
>
> **Actually:** Microsoft's docs note that storage location is a runtime implementation detail. For example, an `int` field inside a `class` lives with that object on the managed heap. Focus on **copy semantics** instead.

## What about `null` and `string`?

A reference variable can hold `null` (meaning "points to no object"), whereas a plain value type like `int` always holds a value (such as `0`) unless you opt into `int?`.

Note one special reference type: `string`. Even though `string` is a reference type, it is **immutable**, so editing text always returns a brand-new `string` instead of mutating shared characters.

## Common mistakes

- **Assuming copying a reference variable clones the collection.** Writing `var copy = original;` makes both names point to the same array or list. Clone the collection when you need an independent copy.
- **Expecting a `struct` inside a `class` to act like a reference.** Value semantics still hold: reading a `struct` property copies its value.
- **Explaining value types solely as "stack memory."** Describe copy-by-value versus shared-reference behavior instead.

## Recap

- Value types (`int`, `decimal`, `bool`, `struct`, `enum`) copy their actual data on assignment.
- Reference types (`class`, arrays, `string`, `interface`) copy only the reference, so two variables can view the same mutable object.
- Storage on the stack or heap is an implementation detail; copy semantics define the behavior you see in code.
- `string` is a reference type, yet behaves safely during assignment because strings are immutable.

**You now know how value and reference types behave.** Next, lesson 2.3 shows how to convert between types and parse text safely.
