---
slug: dotnet-platform-and-csharp
title: "What .NET and C# are"
topic: getting-started
kind: concept
summary: "What C# and .NET are, how the CLR compiles IL to machine code, and how modern .NET LTS releases work."
goal: "Explain what C# and .NET do, trace the C# to IL to CLR JIT pipeline, and distinguish modern .NET from .NET Framework."
requires: []
aliases: [clr-il-and-jit, managed-code-and-gc, modern-dotnet-vs-framework, releases-lts-and-sts]
tags: [dotnet, csharp, clr, jit, lts]
related: [dotnet-sdk-and-first-app, projects-and-nuget]
---
## Why you need it

> **Key idea:** **C#** is the typed language you write, and **.NET** is the cross-platform runtime and library ecosystem that executes it.

Corner Café tracks daily drink orders, prices, and inventory in spreadsheets. Every evening, staff copy totals by hand and fix typos. A small program can calculate receipts, check stock, and summarize sales in seconds.

**C#** gives you a clean, readable, type-safe language to write that logic. **.NET** gives you the runtime engine and standard libraries to run it on Windows, macOS, and Linux.

> **C#:** a modern, object-oriented, type-safe programming language created for .NET.

> **.NET:** an open-source, cross-platform development platform containing a runtime, standard libraries, and build tools.

```csharp
// Program.cs
string[] drinks = ["Espresso", "Cappuccino", "Latte"];

foreach (string drink in drinks)
{
    Console.WriteLine($"Now serving: {drink}");
}
```

**Result:**

```text
Now serving: Espresso
Now serving: Cappuccino
Now serving: Latte
```

Notice there is no boilerplate class wrapper around `Program.cs`. The compiler also checks types before your program runs, catching typos early.

## How the CLR compiles and runs code

> **Key idea:** The C# compiler translates code into **IL**, and the **CLR** compiles that IL to native machine code at run time.

When you build a C# app, it does not turn straight into CPU instructions by default. Instead, the compiler checks your types and emits **Intermediate Language (IL)** inside an **assembly** (a `.dll` file).

> **Intermediate Language (IL):** compact, CPU-independent instructions produced by the C# compiler.

> **Common Language Runtime (CLR):** the .NET execution engine that loads assemblies, compiles IL, and manages memory.

At launch, the **CLR** runs its **JIT (Just-In-Time) compiler** to convert IL methods into native machine code for your CPU.

```flow
@steps
src: Program.cs | C# source code @primary
csc: C# compiler | checks syntax and types
il: Assembly (.dll) | Intermediate Language (IL) @blue
clr: CLR + JIT | compiles IL to CPU code @green
out: Terminal output | prints each drink @amber
src -> csc: builds
= The C# compiler reads Program.cs and checks every type and syntax rule.
csc -> il: emits IL
= Valid code is compiled into CPU-independent IL inside a .dll assembly.
il -> clr: loads & JIT-compiles
= When you run the app, the CLR JIT-compiles methods into native CPU instructions.
clr -> out: executes
= The program runs at native speed and prints the café menu.
```

> **You might think:** C# runs like a slow line-by-line script because it does not ship raw machine code by default.
>
> **Actually:** Once the JIT compiles a method, your CPU executes native machine code directly. For specialized startup needs, **.NET** also supports opt-in **Native AOT** to compile ahead of time.

## Managed code and the garbage collector

> **Key idea:** Code running inside the CLR is **managed code**, where a **garbage collector** frees unused memory automatically.

In low-level languages like C, you allocate and free memory manually. Forgetting to free memory causes leaks; freeing it too early crashes the app.

In .NET, the **garbage collector (GC)** tracks objects you create and reclaims memory once nothing references them.

> **Garbage collector (GC):** the CLR component that automatically reclaims memory used by unreachable objects.

Because the GC decides *when* to run based on memory pressure, managed memory cleanup is non-deterministic. You also get the **Base Class Library (BCL)** out of the box for text, collections, JSON, files, and HTTP.

## Modern .NET versus .NET Framework

> **Key idea:** Always build new apps on **modern .NET** (.NET 5+), not legacy Windows-only **.NET Framework**.

Older blog posts mention `.NET Framework` or `.NET Core`. Microsoft unified them at **.NET 5** in 2020 (skipping "4" to avoid confusion with Framework 4.x).

| Platform | OS Support | Status |
|---|---|---|
| **Modern .NET (.NET 5–10)** | Windows, macOS, Linux | Active development, open source |
| **.NET Core (1.0–3.1)** | Cross-platform | Superseded by .NET 5+ |
| **.NET Framework (4.8.1)** | Windows only | Maintenance mode for legacy apps |

Microsoft ships a new major .NET release every November. Even versions are **LTS** (Long-Term Support, 3 years), and odd versions are **STS** (Standard-Term Support, 18 months to 2 years).

This course targets **.NET 10 (LTS)** and **C# 14**, shipped in November 2025 and supported until November 2028.

## What you will build

This course follows **Corner Café** across three tracks:

- **Foundations:** you write console apps, handle exact money math, store menus in collections, and model items with classes.
- **Building real programs:** you use interfaces, records, pattern matching, generics, LINQ, JSON, and xUnit tests.
- **Production .NET:** you build async services, wire dependency injection, expose ASP.NET Core Minimal APIs with EF Core, and ship containers.

## Common mistakes

- **Confusing C# with .NET.** C# is the programming language; .NET is the platform and runtime. F# also runs on .NET.
- **Targeting .NET Framework for new cross-platform apps.** .NET Framework 4.8.1 is Windows-only. Choose modern .NET (`net10.0`) for new projects.
- **Forgetting a trailing semicolon.** Writing `Console.WriteLine("Espresso")` without `;` stops the build with `error CS1002: ; expected`.

## Recap

- C# is a type-safe language, while .NET provides the CLR runtime, JIT compiler, GC, and Base Class Library.
- The C# compiler builds `.cs` files into IL assemblies, which the CLR JIT-compiles to native CPU code.
- The garbage collector reclaims unused managed memory automatically.
- Modern .NET (.NET 5+) is cross-platform and open source; .NET 10 (LTS) with C# 14 is the current baseline.

**You now know what .NET and C# are.** Next, lesson 1.2 installs the .NET SDK and runs your first C# program.
