---
id: lesson-14
slug: delegates-lambdas-and-events
title: "Delegates, Lambdas, and Events"
level: intermediate
order: 14
duration: 22
tags:
  - delegates
  - lambdas
  - events
  - func-action
  - closures
summary: "Treating code as data: delegates as type-safe references to methods, the built-in Func/Action/Predicate types, lambda expressions and closures, and the event pattern for publisher/subscriber notifications."
---

# Learning Objectives

By the end of this lesson you will be able to:

- Explain what a **delegate** is and use the built-in **`Func`**, **`Action`**, and **`Predicate`** types.
- Write **lambda expressions** and understand **closures**.
- Pass behavior into methods (the basis of LINQ).
- Define and raise **events** using the publisher/subscriber pattern.

# Why It Matters

Sometimes you want to pass **behavior**, not just data — "run *this* when a button is clicked", "keep
items matching *this* rule". Delegates and lambdas make functions first-class values in C#, and events
build a clean notification system on top. This lesson underpins LINQ, async callbacks, and UI/event
programming.

# Concept Explanation

### Delegates

A **delegate** is a type that holds a reference to a method with a matching signature — a **type-safe
function pointer**:

```csharp
public delegate int Transform(int x);   // any method: int -> int

int Square(int n) => n * n;

Transform t = Square;    // point the delegate at a method
Console.WriteLine(t(5)); // 25 — call through the delegate
```

### Func, Action, Predicate

You rarely declare your own delegate types; the BCL provides generic ones:

- **`Func<..., TResult>`** — returns a value. `Func<int, int>` is "int → int"; `Func<int, int, int>`
  is "(int, int) → int".
- **`Action<...>`** — returns **void**. `Action<string>` takes a string, returns nothing.
- **`Predicate<T>`** — returns **bool**; a test. `Predicate<int>` is "int → bool".

```csharp
Func<int, int> square = n => n * n;
Action<string> log = msg => Console.WriteLine(msg);
Predicate<int> isEven = n => n % 2 == 0;
```

### Lambda expressions

A **lambda** is an inline, anonymous function written with `=>`:

```csharp
Func<int, int, int> add = (a, b) => a + b;    // expression lambda
Action greet = () => Console.WriteLine("Hi");  // no parameters
```

A lambda can **capture** variables from its surrounding scope — that's a **closure**:

```csharp
int factor = 3;
Func<int, int> multiply = n => n * factor;    // captures 'factor'
Console.WriteLine(multiply(5));               // 15
```

### Passing behavior to methods

Because functions are values, you can hand them to other methods. This is exactly how LINQ works:

```csharp
var numbers = new List<int> { 1, 2, 3, 4, 5 };
List<int> evens = numbers.FindAll(n => n % 2 == 0);   // pass a test
int firstBig = numbers.Find(n => n > 3);              // 4
```

### Multicast delegates

A delegate can reference **several** methods; `+=` adds and `-=` removes. Invoking it calls them all in
order — the foundation of events.

### Events

An **event** is an encapsulated multicast delegate: a **publisher** exposes it, **subscribers** attach
handlers with `+=`, and only the publisher can **raise** it. The convention uses `EventHandler` /
`EventHandler<T>`:

```csharp
public class Button
{
    public event EventHandler? Clicked;                 // the event

    public void Press() => Clicked?.Invoke(this, EventArgs.Empty);  // raise safely
}

var button = new Button();
button.Clicked += (sender, e) => Console.WriteLine("Clicked!");   // subscribe
button.Press();   // prints "Clicked!"
```

`Clicked?.Invoke(...)` uses the null-conditional operator so raising is safe when there are **no**
subscribers (the event is `null`).

# Key Terminology

- **Delegate** — a type-safe reference to a method with a given signature.
- **`Func` / `Action` / `Predicate`** — built-in delegate types (returns value / returns void / returns bool).
- **Lambda expression** — an inline anonymous function written with `=>`.
- **Closure** — a lambda that captures variables from its enclosing scope.
- **Multicast delegate** — a delegate referencing multiple methods (`+=`/`-=`).
- **Event** — an encapsulated multicast delegate; publisher raises, subscribers handle.
- **`EventHandler` / `EventArgs`** — the standard event signature and data base type.

# Options and Trade-offs

| Decision | Option A | Option B | How to choose |
| -------- | -------- | -------- | ------------- |
| Delegate type | built-in **`Func`/`Action`** | custom `delegate` | Use built-ins almost always; a named delegate only for clarity or unusual signatures. |
| Notify others | **event** | direct method call | Event when one source notifies many, loosely coupled subscribers; direct call for a single known target. |
| Inline behavior | **lambda** | a named method | Lambda for short, local logic; a named method when it's reused or complex. |

# Worked Example

A tiny event-driven temperature sensor:

```csharp
public class Thermostat
{
    private double _temp;
    public event EventHandler<double>? TemperatureChanged;

    public double Temperature
    {
        get => _temp;
        set
        {
            if (value == _temp) return;
            _temp = value;
            TemperatureChanged?.Invoke(this, value);   // notify subscribers
        }
    }
}

var thermostat = new Thermostat();
thermostat.TemperatureChanged += (sender, temp) =>
{
    if (temp > 25) Console.WriteLine($"Too hot: {temp}°C");
};

thermostat.Temperature = 22;   // (no message)
thermostat.Temperature = 30;   // Too hot: 30°C
```

The thermostat (publisher) doesn't know who's listening; subscribers react through a lambda handler.
Adding a second subscriber (e.g. a logger) needs no change to `Thermostat`.

# Real World Analogy

An **event** is a **newsletter**. The publisher sends an issue whenever there's news; subscribers who
signed up (`+=`) all receive it, and can unsubscribe (`-=`) anytime. The publisher doesn't need to know
each reader — it just sends to the list. A **lambda** is a short handwritten note you attach as your
"what to do when the newsletter arrives".

# Examples

## Example 1 — Basic: pass a rule

`words.FindAll(w => w.Length > 3)` passes a lambda as the matching rule. The method runs your rule
against each item.

**Why this works:** the method accepts a `Predicate<T>`/`Func<T,bool>`, so behavior is a parameter.

## Example 2 — Real-world: decoupled notifications

A download manager raises a `ProgressChanged` event. A progress bar and a logger both subscribe;
neither the manager nor the subscribers know about each other.

**Why this works:** events invert the dependency — publishers broadcast, subscribers opt in.

## Example 3 — Pitfall: forgetting to unsubscribe

A long-lived publisher holds references to subscriber handlers. If subscribers never `-=`, they can't be
garbage-collected — a **memory leak**.

**Why this bites:** the event keeps the subscriber alive. Unsubscribe when done (or use weak patterns
for long-lived publishers).

# Common Mistakes

- **Declaring custom delegates unnecessarily.** Prefer `Func`/`Action`/`Predicate`.
- **Raising an event without a null check.** Use `MyEvent?.Invoke(...)` in case there are no subscribers.
- **Leaking via events.** Unsubscribe (`-=`) handlers on long-lived publishers.
- **Surprising closure capture.** A lambda captures the *variable*, not a snapshot — be careful capturing loop variables.

# Best Practices

- Use **`Func`/`Action`/`Predicate`** for passing behavior; reserve custom delegates for clarity.
- Raise events with the **null-conditional** `?.Invoke` and the standard `(sender, args)` signature.
- Keep lambdas **short**; extract to a named method when logic grows.
- **Unsubscribe** from events you no longer need, especially with long-lived publishers.

# Summary

- A **delegate** is a type-safe reference to a method; **`Func`/`Action`/`Predicate`** are the built-in ones.
- **Lambdas** (`=>`) are inline functions; capturing outer variables makes them **closures**.
- Passing functions as arguments lets methods take **behavior** (the basis of LINQ).
- **Events** are encapsulated multicast delegates for publisher/subscriber notifications; raise with `?.Invoke`.
- Unsubscribe to avoid leaks; prefer built-in delegate types and short lambdas.

# Flash Cards

Q: What is a delegate?
A: A type that holds a reference to a method with a matching signature — a type-safe "function pointer" you can call or pass around.

Q: What's the difference between Func, Action, and Predicate?
A: Func<...,TResult> returns a value; Action<...> returns void; Predicate<T> takes a T and returns bool (a test).

Q: What is a closure?
A: A lambda (or anonymous method) that captures variables from its enclosing scope, "closing over" them so it can use them when later invoked.

Q: How do you raise an event safely when there might be no subscribers?
A: Use the null-conditional operator: `MyEvent?.Invoke(this, args);` — it does nothing if the event (delegate) is null.

Q: In the event pattern, who can raise the event and who reacts?
A: Only the publisher (the class declaring the event) can raise it; subscribers attach handlers with += and react when it's raised.

Q: Why can events cause memory leaks?
A: The publisher's event holds references to subscriber handlers; if subscribers never unsubscribe (-=), they can't be garbage-collected while the publisher lives.

# Exercises

### Easy
Declare `Func<int, int> triple = n => n * 3;` and `Action<string> shout = s => Console.WriteLine(s.ToUpper());`.
Call both and print the results.

### Medium
Write a method `List<T> Filter<T>(List<T> items, Predicate<T> keep)` that returns items matching `keep`.
Use it with a lambda to keep even numbers, then to keep long strings.

### Challenging
Build a `Stopwatch`-like `Timer` class with a `Tick` event (`EventHandler`). Raise it a few times in a
loop; subscribe two handlers (one counts ticks, one prints). Then unsubscribe one and show it stops
receiving ticks. Explain why unsubscribing matters.

# Further Reading

- .NET — *Delegates*: <https://learn.microsoft.com/dotnet/csharp/programming-guide/delegates/>
- .NET — *`Func` and `Action`*: <https://learn.microsoft.com/dotnet/api/system.func-2>
- .NET — *Lambda expressions*: <https://learn.microsoft.com/dotnet/csharp/language-reference/operators/lambda-expressions>
- .NET — *Events*: <https://learn.microsoft.com/dotnet/csharp/programming-guide/events/>
- .NET — *How to raise and consume events*: <https://learn.microsoft.com/dotnet/standard/events/>
