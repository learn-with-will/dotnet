---
slug: managed-code-and-gc
title: "Managed Code and Garbage Collection"
topic: runtime-and-cli
kind: concept
summary: "The Common Language Runtime manages memory automatically through non-deterministic garbage collection."
tags:
  - clr
  - gc
  - memory
  - managed-code
related:
  - clr-il-and-jit
  - modern-dotnet-vs-framework
  - idisposable-and-using-statements
---

> **In one line:** Managed code executes under the CLR, which provides automatic memory reclamation via generational garbage collection.

## The idea

In unmanaged environments like C or C++, developers manually allocate and free heap memory with `malloc` and `free`. Forgetting to deallocate creates memory leaks, while freeing too early causes dangling pointers and critical vulnerabilities.

In .NET, code that targets the CLR is called **managed code**. The CLR manages memory on your behalf through an automatic, background **Garbage Collector (GC)**. When you instantiate a reference type with `new`, memory is allocated on the managed heap. When those objects are no longer reachable from any root reference (such as local variables, static fields, or CPU registers), the GC reclaims the memory automatically.

| Generation | Object Lifetime | Collection Frequency |
|---|---|---|
| **Gen 0** | Short-lived temporary objects (local variables) | Very frequent, sub-millisecond |
| **Gen 1** | Buffer between short-lived and long-lived | Frequent, fast cleanup |
| **Gen 2** | Long-lived objects (caches, singletons) | Infrequent, full GC sweep |
| **LOH** | Large Object Heap (objects >= 85,000 bytes) | Swept during Gen 2 collections |

> **Note:** The .NET Garbage Collector is **non-deterministic**. You cannot predict the exact millisecond when an unreachable object is collected. Deterministic cleanup of external OS handles (files, database connections) requires `IDisposable`.

## See it

Observe how object allocation occurs without explicit deallocation:

```csharp
public void ProcessData()
{
    // Allocated on the managed heap (Gen 0)
    byte[] temporaryBuffer = new byte[1024];
    temporaryBuffer[0] = 42;

    // When ProcessData returns, temporaryBuffer falls out of scope.
    // The GC will reclaim this memory during the next Gen 0 collection.
}
```

The developer never writes `free` or `delete`. The runtime tracks object references automatically.

## Go deeper

The .NET GC is a generational, tracing collector. It operates on the empirical observation that most objects die young (Gen 0). Surviving objects are promoted to Gen 1, and eventually Gen 2. By concentrating collection efforts on Gen 0, the GC minimizes pause times. Modern .NET also supports Server GC (dedicated GC threads and heaps per CPU core) and Background GC, allowing concurrent collections while user threads run.

Understanding the interplay between the .NET compilation pipeline and host runtime mechanics empowers developers to diagnose deployment anomalies early. When assemblies are loaded into memory, the CLR verifies Intermediate Language byte sequences against type metadata before emitting optimized native machine code. This architecture decouples software authoring from physical CPU target specifications, guaranteeing reproducible execution across local workstations, cloud container hosts, and diverse continuous integration environments.

## Watch out

- The GC only manages managed memory; unmanaged resources like open file streams or sockets require deterministic disposal with using.
- Holding onto object references in static collections prevents the GC from ever reclaiming that memory, causing memory leaks.

## Remember

- Managed code runs under the CLR with automated memory management.
- The generational GC categorizes heap objects into Gen 0, Gen 1, Gen 2, and the Large Object Heap.
- Garbage collection is non-deterministic; do not rely on it to close files or release database connections.
