---
id: lesson-08
slug: classes-and-objects
title: "Classes and Objects"
level: beginner
order: 8
duration: 24
tags:
  - classes
  - objects
  - properties
  - constructors
  - encapsulation
summary: "Modeling your own types with classes: fields and properties (auto, computed, and init-only), constructors including C# 12 primary constructors, the this reference, access modifiers and encapsulation, static members, and object initializers."
---

# Learning Objectives

By the end of this lesson you will be able to:

- Define a **class** and create **objects** (instances) from it.
- Store state in **fields** and expose it safely with **properties**.
- Initialize objects with **constructors** (including **primary constructors**) and **object initializers**.
- Use **access modifiers** to achieve **encapsulation**.
- Tell **instance** members from **static** members.

# Why It Matters

Classes let you create your **own types** that bundle data and behavior together — a `BankAccount`, an
`Order`, a `Player`. This is the heart of object-oriented programming and the foundation for the whole
intermediate tier. Doing it well (especially **encapsulation**) keeps large programs maintainable.

# Concept Explanation

### Classes and objects

A **class** is a blueprint; an **object** is a concrete thing built from it with `new`:

```csharp
public class Dog
{
    public string Name { get; set; } = "";
    public void Bark() => Console.WriteLine($"{Name} says woof!");
}

var d = new Dog { Name = "Rex" };
d.Bark();   // Rex says woof!
```

`Dog` is the class (reference type); `d` is an object. You can make many objects from one class, each
with its own data.

### Fields and properties

A **field** is a variable that holds an object's data. A **property** is a smart accessor that looks
like a field but runs code on get/set — the idiomatic way to expose state:

```csharp
public class Person
{
    // Auto-property: the compiler creates the hidden backing field.
    public string Name { get; set; } = "";

    // init-only: settable only during construction, then read-only.
    public DateOnly BirthDate { get; init; }

    // Computed (read-only) property: derived, no stored value.
    public int Age => DateTime.Now.Year - BirthDate.Year;
}
```

- **Auto-property** (`{ get; set; }`) is the common case.
- **`init`** makes a property settable only while constructing the object (great for immutability).
- A **computed property** (`=>`) derives its value each time and has no setter.
- Since **C# 14**, you can write custom accessor logic without declaring a backing field using the
  `field` keyword — e.g. validate in a `set` while the compiler supplies the storage.

### Constructors

A **constructor** runs when an object is created, to set it up. You can write your own with parameters:

```csharp
public class BankAccount
{
    public string Owner { get; }
    public decimal Balance { get; private set; }

    public BankAccount(string owner, decimal opening)
    {
        Owner = owner;
        Balance = opening;
    }
}

var acct = new BankAccount("Ada", 100m);
```

Since **C# 12**, a **primary constructor** puts parameters right on the class declaration:

```csharp
public class BankAccount(string owner, decimal opening)
{
    public string Owner { get; } = owner;
    public decimal Balance { get; private set; } = opening;
}
```

### `this`

`this` refers to the current object. It disambiguates a field from a parameter of the same name and
lets an object pass itself to other code.

### Access modifiers and encapsulation

Access modifiers control who can see a member:

- **`public`** — everyone.
- **`private`** — only this class (the default for class members).
- **`protected`** — this class and subclasses.
- **`internal`** — this assembly (project).

**Encapsulation** means hiding internal state and exposing a controlled surface. Keep fields
`private` and expose behavior through methods/properties, so an object stays in a valid state:

```csharp
public class BankAccount
{
    public decimal Balance { get; private set; }   // read anywhere, set only inside

    public void Deposit(decimal amount)
    {
        if (amount <= 0) throw new ArgumentException("Must be positive");
        Balance += amount;
    }
}
```

### Static members

A **static** member belongs to the **type**, not to any instance — shared by all:

```csharp
public class Counter
{
    public static int Total { get; private set; }
    public Counter() => Total++;
}
new Counter(); new Counter();
Console.WriteLine(Counter.Total);   // 2  (accessed via the type)
```

### Object initializers

You can set accessible properties right after `new`, without a matching constructor:

```csharp
var p = new Person { Name = "Grace", BirthDate = new DateOnly(1906, 12, 9) };
```

# Key Terminology

- **Class** — a blueprint that defines a reference type's data and behavior.
- **Object / instance** — a concrete value created from a class with `new`.
- **Field** — a variable holding an object's data (keep them `private`).
- **Property** — an accessor (`get`/`set`/`init`) that looks like a field but can run logic.
- **Constructor** — special code that initializes a new object; **primary constructor** puts params on the class.
- **`this`** — the current object.
- **Access modifier** — `public`/`private`/`protected`/`internal`.
- **Encapsulation** — hiding internal state behind a controlled public surface.
- **Static member** — belongs to the type, shared across all instances.

# Options and Trade-offs

| Decision | Option A | Option B | How to choose |
| -------- | -------- | -------- | ------------- |
| Expose data | **property** | public field | Always prefer a property — you can add validation/logic later without breaking callers. |
| Set at creation | **constructor** | object initializer | Constructor for *required* values; initializer for optional ones. |
| Immutable-ish | `{ get; init; }` | `{ get; set; }` | `init` when a value shouldn't change after construction. |
| Belongs to | **instance** member | `static` member | Static for data/behavior shared by all instances (counters, factory methods, constants). |

# Worked Example

A small, well-encapsulated `BankAccount`:

```csharp
public class BankAccount(string owner, decimal opening)
{
    public string Owner { get; } = owner;
    public decimal Balance { get; private set; } = opening;

    public void Deposit(decimal amount)
    {
        if (amount <= 0) throw new ArgumentException("Deposit must be positive.");
        Balance += amount;
    }

    public bool TryWithdraw(decimal amount)
    {
        if (amount <= 0 || amount > Balance) return false;
        Balance -= amount;
        return true;
    }
}

var acct = new BankAccount("Ada", 100m);
acct.Deposit(50m);
Console.WriteLine(acct.TryWithdraw(200m)); // False (insufficient funds)
Console.WriteLine(acct.Balance);           // 150
```

`Balance` can be **read** anywhere but only **changed** through `Deposit`/`TryWithdraw`, which enforce
the rules — so the balance can never go negative or change by an invalid amount.

# Real World Analogy

A class is a **cookie cutter**; each cookie is an **object**. The cutter defines the shape (the
properties and methods); every cookie is a separate treat with its own decorations (its own data). A
**static** member is like the **oven temperature** — one shared setting for the whole batch, not a
property of any single cookie.

# Examples

## Example 1 — Basic: model a thing

A `Book` class with `Title`, `Author`, and `Year` properties, created via an object initializer, groups
related data into one meaningful type instead of loose variables.

**Why this works:** a class gives a set of related values a name and a shape.

## Example 2 — Real-world: enforce invariants

`BankAccount` makes `Balance` `private set` and validates in `Deposit`/`TryWithdraw`, so no outside code
can set a nonsensical balance.

**Why this works:** encapsulation keeps the object valid by funneling changes through checked methods.

## Example 3 — Pitfall: public fields leak control

A class with a `public decimal balance;` field lets any code write `acct.balance = -1000;`, bypassing
all rules.

**Why this bites:** public mutable fields have no gatekeeper. Use a property with a `private set` and
methods that validate.

# Common Mistakes

- **Exposing `public` fields.** Use properties so you can validate and evolve the type.
- **Forgetting to initialize non-nullable properties.** Give them a default (`= "";`) or set them in a constructor.
- **Putting everything `static`.** Static is for shared data/behavior, not a default for regular objects.
- **Confusing the class with the object.** The class is the blueprint; `new` makes an instance.

# Best Practices

- Keep fields **`private`**; expose **properties** and **methods**.
- Use constructors (or primary constructors) for **required** state; **`init`** for values fixed at creation.
- Enforce **invariants** in constructors and mutating methods (validate inputs).
- Name classes as **nouns** (`Invoice`, `Player`) and methods as **verbs** (`Deposit`, `Render`).

# Summary

- A **class** is a blueprint; **objects** are instances created with `new`.
- Store data in **private fields**; expose it with **properties** (`get`/`set`/`init`, computed).
- Initialize with **constructors** (or **primary constructors**, C# 12) and **object initializers**.
- **Access modifiers** enable **encapsulation** — hide state, expose controlled behavior.
- **Static** members belong to the type and are shared across all instances.

# Flash Cards

Q: What's the difference between a class and an object?
A: A class is the blueprint (the type definition); an object is a concrete instance created from it with `new`. One class can produce many objects.

Q: Why prefer a property over a public field?
A: A property can validate or compute on get/set and can evolve later without breaking callers, whereas a public field exposes raw state with no gatekeeper.

Q: What does an init-only property (`{ get; init; }`) allow?
A: It can be set during object construction (constructor or object initializer) but is read-only afterward — useful for immutability.

Q: What is encapsulation, and how do you achieve it in C#?
A: Hiding internal state behind a controlled interface. Keep fields private and expose behavior via properties/methods that enforce the object's rules.

Q: What does the `static` keyword mean on a member?
A: The member belongs to the type itself, shared by all instances, and is accessed via the type name (e.g., Counter.Total) rather than an object.

Q: What is a primary constructor (C# 12)?
A: Constructor parameters declared directly on the class/struct header (e.g., `class Account(string owner)`), usable to initialize members concisely.

# Exercises

### Easy
Define a `Book` class with `Title`, `Author`, and `Year` auto-properties. Create two books with object
initializers and print their details.

### Medium
Write a `Rectangle` class with `Width` and `Height` properties and a computed `Area` property. Create a
few rectangles and print their areas. Make `Width`/`Height` `init`-only.

### Challenging
Extend the `BankAccount` example with a `Transfer(BankAccount to, decimal amount)` method that uses
`TryWithdraw` and `Deposit`. Ensure the transfer fails cleanly (no money moves) if funds are
insufficient, and demonstrate it with two accounts.

# Further Reading

- .NET — *Classes*: <https://learn.microsoft.com/dotnet/csharp/fundamentals/types/classes>
- .NET — *Objects*: <https://learn.microsoft.com/dotnet/csharp/fundamentals/object-oriented/objects>
- .NET — *Properties*: <https://learn.microsoft.com/dotnet/csharp/properties>
- .NET — *Constructors* (incl. primary constructors): <https://learn.microsoft.com/dotnet/csharp/programming-guide/classes-and-structs/constructors>
- .NET — *Access modifiers*: <https://learn.microsoft.com/dotnet/csharp/programming-guide/classes-and-structs/access-modifiers>
