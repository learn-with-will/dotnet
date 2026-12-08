---
slug: arrays-and-lists
title: "Arrays and List"
topic: collections
kind: task
summary: "Store fixed-size sequences in arrays and growable sequences in List<T>, and index items from either end."
goal: "Choose between arrays and List<T>, add or remove elements cleanly, and index from the start or end."
requires: [loops-and-iteration-guide]
aliases: [fixed-size-arrays, generic-list]
api: ["T[]", "List<T>", "^1"]
tags: [arrays, list, collections, indexing]
related: [dictionaries-and-sets, project-menu-tracker]
---
## Why you need it

> **Key idea:** Use a fixed-size **array** (`T[]`) when the length never changes, and **`List<T>`** when items are added or removed.

Corner Café always offers exactly three cup sizes (`"S"`, `"M"`, `"L"`). A customer's order queue, on the other hand, grows as people walk in and shrinks as drinks are served.

## Fixed-size arrays

> **Array:** a fixed-length sequence of elements of the same type, indexed starting at zero.

Once created, an array's length (`sizes.Length`) cannot change. Use index `0` for the first item and `^1` for the last item.

```csharp
// Program.cs
string[] sizes = ["S", "M", "L"];

Console.WriteLine($"Count: {sizes.Length}");
Console.WriteLine($"First: {sizes[0]}, Last: {sizes[^1]}");
```

**Result:**

```text
Count: 3
First: S, Last: L
```

## Growable lists with `List<T>`

> **`List<T>`:** a generic, resizable collection in `System.Collections.Generic` that grows automatically as you add items.

Unlike arrays, `List<T>` uses `.Count` instead of `.Length` and provides `.Add()`, `.Insert()`, `.Remove()`, and `.Contains()`.

| Feature | Array (`string[]`) | `List<string>` |
|---|---|---|
| Size fixed at creation? | Yes | No, grows dynamically |
| Size property | `.Length` | `.Count` |
| Add or remove items | Not directly | `.Add()`, `.Insert()`, `.Remove()` |

```csharp
// Program.cs
List<string> order = ["Espresso", "Latte"];
order.Add("Mocha");
order.Insert(1, "Cortado");
order.Remove("Latte");

Console.WriteLine($"Count: {order.Count} -> {string.Join(", ", order)}");
```

**Result:**

```text
Count: 3 -> Espresso, Cortado, Mocha
```

> **You might think:** `list.Add(item)` makes a brand-new list copy like `string` methods do.
>
> **Actually:** `List<T>` is **mutable**. `.Add()`, `.Insert()`, and `.Remove()` modify that same list in place and return nothing (or a `bool` for `Remove`).

## Try it

**Step 1.** Save this file as `OrderQueue.cs` and run `dotnet run OrderQueue.cs`:

```csharp
// OrderQueue.cs
string[] sizes = ["S", "M", "L"];
List<string> queue = ["Espresso", "Latte"];

queue.Add($"Mocha ({sizes[^1]})");
queue.Remove("Espresso");

foreach (string item in queue)
{
    Console.WriteLine($"Next up: {item}");
}
```

**Result:**

```text
Next up: Latte
Next up: Mocha (L)
```

**Step 2.** Print `queue[0]` and `queue[^1]` to confirm both ends work on `List<T>` as well as arrays.

## Common mistakes

- **Reading past the last index.** Accessing `sizes[3]` on a 3-item array throws `IndexOutOfRangeException`. Valid indexes run from `0` to `Length - 1`.
- **Using `.Length` on a `List<T>`.** Arrays expose `.Length`, while `List<T>` exposes `.Count`. Calling `.Length` on a list fails with `error CS1061`.
- **Removing while looping with `foreach`.** Calling `queue.Remove(...)` inside `foreach (var x in queue)` throws `InvalidOperationException`. Collect removals first or loop backward with `for`.

## Recap

- Arrays (`T[]`) have a fixed `.Length` and work well for constant-size lists such as drink sizes.
- `List<T>` has a dynamic `.Count` and mutates in place via `.Add()`, `.Insert()`, and `.Remove()`.
- Index from the start with `[0]` and from the end with `[^1]`.
- Never go past `Count - 1` or modify a collection during `foreach`.

**You now know how arrays and `List<T>` work.** Next, lesson 5.2 adds fast key-value lookups with `Dictionary`, uniqueness with `HashSet`, and C# 12 collection expressions.
