---
slug: interfaces-and-contracts
title: "Interfaces and BCL contracts"
topic: inheritance-and-interfaces
kind: task
summary: "Define capability contracts with interfaces, implement multiple interfaces, sort items with IComparable<T>, and decouple dependencies."
goal: "Design and implement C# interfaces, adopt standard BCL contracts like IComparable<T>, and depend on abstractions rather than concrete types."
requires: [abstract-and-sealed]
aliases: [defining-and-implementing-interfaces, multiple-interface-implementation, common-bcl-interfaces, dependency-abstraction-with-interfaces]
api: ["interface", "IComparable<T>", "IEquatable<T>"]
tags: [interfaces, contracts, bcl, dependency-abstraction]
related: [abstract-and-sealed, dependency-injection-guide]
---
## Why you need it

> **Key idea:** An **interface** defines *what* a type can do without forcing it into a shared base class hierarchy.

Corner Café wants to print receipts to the terminal during local testing, or to a thermal printer or log file in production. It also wants `List<CafeItem>.Sort()` to sort menu items by price. Interfaces make both possible without coupling code to concrete implementations.

## Defining and implementing interfaces

> **Interface:** a contract (by convention named starting with `I`, such as `IReceiptPrinter`) specifying members a class or struct must implement.

Unlike class inheritance, a C# class or struct can implement **multiple interfaces** separated by commas (`class CafeItem : IPriceable, IComparable<CafeItem>`).

| BCL Interface | Contract | What it unlocks |
|---|---|---|
| `IComparable<T>` | `int CompareTo(T? other)` | `List<T>.Sort()`, ordering |
| `IEquatable<T>` | `bool Equals(T? other)` | Fast typed equality checks |
| `IEnumerable<T>` | `IEnumerator<T> GetEnumerator()` | `foreach` and LINQ queries |
| `IDisposable` | `void Dispose()` | Deterministic `using` cleanup |

## Depending on abstractions

> **Key idea:** Accept an **interface** (`IReceiptPrinter`) in your order logic so callers can swap implementations freely—including test fakes.

```csharp
// Program.cs
List<CafeItem> items =
[
    new CafeItem("Mocha", 5.25m),
    new CafeItem("Espresso", 3.00m),
    new CafeItem("Oat Latte", 4.75m)
];
items.Sort();

IReceiptPrinter printer = new ConsolePrinter();
foreach (var item in items) printer.Print(item.FormatLine());
```

```csharp
// CafeTypes.cs
interface IReceiptPrinter { void Print(string line); }
interface IPriceable { decimal Price { get; } }

class ConsolePrinter : IReceiptPrinter
{
    public void Print(string line) => Console.WriteLine(line);
}

class CafeItem(string name, decimal price) : IPriceable, IComparable<CafeItem>
{
    public string Name { get; } = name;
    public decimal Price { get; } = price;
    public int CompareTo(CafeItem? other) => Price.CompareTo(other?.Price ?? 0m);
    public string FormatLine() => $"{Name,-10} ${Price:F2}";
}
```

**Result:**

```text
Espresso   $3.00
Oat Latte  $4.75
Mocha      $5.25
```

> **You might think:** Interfaces can hold instance fields just like abstract classes.
>
> **Actually:** Interfaces define contracts (methods, properties, indexers, events), not per-instance fields. Use an `abstract class` when subclasses must share stored instance state.

## Try it

**Step 1.** Save the printer contract into `PrinterDemo.cs` and add a second implementation `MemoryPrinter` that collects lines in a `List<string>` instead of writing to the console:

```csharp
// PrinterDemo.cs
IReceiptPrinter printer = new MemoryPrinter();
printer.Print("Espresso $3.00");
printer.Print("Latte    $4.50");

var mem = (MemoryPrinter)printer;
Console.WriteLine($"Captured {mem.Lines.Count} lines.");

interface IReceiptPrinter { void Print(string line); }

class MemoryPrinter : IReceiptPrinter
{
    public List<string> Lines { get; } = [];
    public void Print(string line) => Lines.Add(line);
}
```

**Step 2.** Run `dotnet run PrinterDemo.cs` and confirm `Captured 2 lines.` prints—the exact pattern used to test code without real printers or networks.

## Common mistakes

- **Omitting `public` on an implemented interface member.** Interface members implemented implicitly must be `public` on the class; leaving off `public` fails with `error CS0737`.
- **Forgetting to implement a member from the interface.** Missing any required method fails with `error CS0535`.
- **Creating an interface with only one possible implementation forever.** Don't add interfaces reflexively for every class; introduce them when you genuinely need polymorphism, testing seams, or BCL contracts.

## Recap

- Interfaces (`I...`) specify capability contracts that any class or struct can implement.
- A type can implement multiple interfaces (`: IPriceable, IComparable<CafeItem>`).
- Standard BCL interfaces such as `IComparable<T>`, `IEnumerable<T>`, and `IDisposable` plug your types straight into .NET APIs.
- Depending on interface parameters (`IReceiptPrinter`) decouples business logic from concrete I/O and prepares code for Dependency Injection and unit testing.

**You have finished chapter 8.** Next, chapter 9 explores value `struct` types, immutable `record` models, `enum` flags, and expressive pattern matching.
