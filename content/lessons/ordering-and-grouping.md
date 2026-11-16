---
slug: ordering-and-grouping
title: "Ordering and Grouping Collections"
topic: linq-and-exceptions
kind: api
summary: "Sort elements with OrderBy and ThenBy, and partition data into hierarchical buckets using GroupBy."
tags:
  - linq
  - orderby
  - groupby
  - sorting
related:
  - linq-method-and-query-syntax
  - filtering-and-projecting
  - aggregation-and-quantifiers
---

> **In one line:** Sort sequences using OrderBy and ThenBy, and partition elements into categorized buckets with GroupBy.

## The idea

Organizing data into structured order or hierarchical buckets is essential for business reporting and presentation:

- **Sorting with `OrderBy` / `OrderByDescending`**: Sorts elements in ascending or descending order based on a specified key.
- **Secondary Sorting with `ThenBy` / `ThenByDescending`**: Specifies subsequent tie-breaking sort criteria when primary keys are identical.
- **Categorizing with `GroupBy`**: Groups elements sharing a common key into an `IEnumerable<IGrouping<TKey, TElement>>`. Each grouping has a `.Key` property and functions as an iterable sequence of matching elements.

| Operator | Purpose | Subsequent Tie-Breaker |
|---|---|---|
| `OrderBy(x => x.Key)` | Primary sort ascending | Follow with `ThenBy` |
| `OrderByDescending(x => x.Key)` | Primary sort descending | Follow with `ThenByDescending` |
| `GroupBy(x => x.Category)` | Partitions items into buckets | Inspect via `group.Key` and `foreach` |

> **Watch out:** Never chain multiple `OrderBy` calls together (e.g. `.OrderBy(a).OrderBy(b)`). The second `OrderBy` completely resets and wipes out the ordering established by the first! Always use **`ThenBy`** for secondary sort criteria.

## See it

Sort records using primary and secondary sort criteria:

```csharp
public record Product(string Name, string Category, decimal Price);

List<Product> products = [
    new("Laptop", "Electronics", 999m),
    new("Phone", "Electronics", 799m),
    new("Desk", "Furniture", 250m),
    new("Chair", "Furniture", 120m)
];

// Sort: Category ascending, then Price descending
var sorted = products.OrderBy(p => p.Category).ThenByDescending(p => p.Price);
```

Group records into hierarchical category buckets:

```csharp
var byCategory = products.GroupBy(p => p.Category);
foreach (var group in byCategory)
{
    Console.WriteLine($"Category: {group.Key} ({group.Count()} items)");
    foreach (var item in group)
    {
        Console.WriteLine($"  - {item.Name}: {item.Price:C}");
    }
}
```

## Go deeper

When you need both grouping and aggregation simultaneously, LINQ allows you to project the grouping immediately:
`products.GroupBy(p => p.Category).Select(g => new { Category = g.Key, TotalValue = g.Sum(p => p.Price) })`. This mirrors SQL `GROUP BY category, SUM(price)` reporting with full compile-time static type safety.

Declarative querying with LINQ combined with structured exception handling enables developers to write expressive, reliable data pipelines. Understanding deferred execution ensures that collection transformations run only when needed, while deterministic resource management with IDisposable guarantees that external operating system handles are released promptly under all operational conditions.

## Watch out

- Do not chain OrderBy after OrderBy; the second call overrides the first. Always use ThenBy for secondary sorting.
- Sorting and grouping are buffer-heavy operations that must inspect all elements before producing the first output.

## Remember

- OrderBy and OrderByDescending establish primary sort order.
- Use ThenBy and ThenByDescending for multi-column tie-breaking sorting.
- GroupBy partitions data into buckets accessible via the Key property.
