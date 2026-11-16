---
slug: events-and-eventhandlers
title: "Events and Publisher-Subscriber"
topic: generics-and-delegates
kind: pattern
summary: "Decouple senders from receivers using the standard C# event pattern and EventHandler delegates."
tags:
  - events
  - event-handler
  - publisher-subscriber
  - decoupling
related:
  - delegates-as-type-safe-pointers
  - built-in-action-and-func
  - lambda-expressions-and-closures
---

> **In one line:** Events provide encapsulated multicast notifications following the publisher-subscriber pattern.

## The idea

While public delegates allow external callers to invoke them directly or overwrite their invocation lists (`delegate = null`), the **`event`** keyword provides encapsulation for the **publisher-subscriber pattern**.

When a member is declared with `event`:
1. **Subscribers** can only add (`+=`) or remove (`-=`) handlers. They cannot invoke the event or clear other subscribers.
2. **Publishers** (the declaring class) retain exclusive authority to raise (invoke) the event.

The standard .NET convention for events uses **`EventHandler<TEventArgs>`**, where `TEventArgs` inherits from `EventArgs` and carries event data payload.

| Member Type | External Caller Permissions | Safety Level |
|---|---|---|
| **Public Delegate** | Can invoke directly; can overwrite with `=` | Unsafe; callers can wipe out other listeners |
| **Public Event** | Can ONLY subscribe (`+=`) or unsubscribe (`-=`) | Safe; encapsulated publisher-subscriber |

> **Tip:** Always raise events using null-conditional invocation: `OrderPlaced?.Invoke(this, args)`. This ensures thread safety and avoids `NullReferenceException` if no subscribers are attached.

## See it

Declare custom event arguments and publisher class:

```csharp
public class OrderEventArgs(string orderId, decimal amount) : EventArgs
{
    public string OrderId { get; } = orderId;
    public decimal Amount { get; } = amount;
}

public class OrderService
{
    public event EventHandler<OrderEventArgs>? OrderCompleted;

    public void PlaceOrder(string id, decimal total)
    {
        Console.WriteLine($"Order {id} processed.");
        OrderCompleted?.Invoke(this, new OrderEventArgs(id, total));
    }
}
```

Attach subscriber listeners using standard += syntax:

```csharp
var service = new OrderService();
service.OrderCompleted += (sender, args) =>
    Console.WriteLine($"[ALERT] Order {args.OrderId} completed for {args.Amount:C}");

service.PlaceOrder("ORD-501", 129.99m);
```

## Go deeper

A notorious source of memory leaks in long-running desktop and server apps is **lingering event subscriptions**. When object A subscribes to an event on singleton object B (`B.Event += A.OnEvent`), object B holds a reference to object A in its delegate invocation list. The Garbage Collector cannot reclaim object A even if all other references are gone! Always unsubscribe (`-=`) or implement `IDisposable` to detach listeners.

## Watch out

- Never invoke an event without null-conditional safety (Event?.Invoke); an event with no subscribers is null.
- Failure to unsubscribe from events on long-lived objects prevents subscribers from being garbage-collected (event memory leaks).

## Remember

- Events encapsulate delegates into safe publisher-subscriber notification streams.
- Subscribers can only add (+=) or remove (-=) event listeners.
- Raise events safely using null-conditional invocation: MyEvent?.Invoke(this, args).
