---
id: lesson-01
slug: what-is-dotnet-and-csharp
title: "What Is .NET and C#?"
level: beginner
order: 1
duration: 18
tags:
  - fundamentals
  - clr
  - dotnet
  - csharp
  - platform
summary: "What .NET and C# are and how they fit together — the runtime (CLR), Intermediate Language and JIT, assemblies and the base class library, the crucial difference between modern .NET and the legacy .NET Framework, and how releases and LTS/STS support work."
---

# Learning Objectives

By the end of this lesson you will be able to:

- Explain what **.NET** is (a platform) and what **C#** is (a language), and how they relate.
- Describe how C# source becomes a running program: **IL**, **assemblies**, the **CLR**, and **JIT**.
- Define **managed code**, the **garbage collector**, and the **base class library (BCL)**.
- Tell **modern .NET** apart from the legacy **.NET Framework** — the single most common point of confusion.
- Understand the yearly release cadence and the difference between **LTS** and **STS** releases.

# Why It Matters

.NET is one of the most widely used development platforms in the world, and C# is its flagship
language. With one skill set you can build console tools, web APIs and sites, desktop and mobile
apps, cloud services, and games. But newcomers constantly trip over one thing: "**.NET**" has meant
two different products over the years. Getting that straight now will save you hours of confusion
later — and help you read documentation correctly.

# Concept Explanation

### .NET is a platform; C# is a language

**.NET** is a **development platform**: a **runtime** that executes your program, a large **library**
of ready-made code, an **SDK** with build tools, and support for several **languages**. **C#**
(pronounced "see sharp") is the most popular of those languages. Others include **F#** (functional)
and **Visual Basic**. This course uses C#.

Modern .NET is **free**, **open source**, and **cross-platform** — it runs on Windows, Linux, and
macOS.

### How your code runs

When you build a C# program, the compiler does **not** produce native machine code directly.
Instead it produces **Intermediate Language (IL)** — a CPU-independent set of instructions — packaged
into an **assembly** (a `.dll` or `.exe` file). At run time, the **CLR** (Common Language Runtime)
loads the assembly and uses a **JIT (Just-In-Time) compiler** to translate IL into native machine
code for whatever CPU you're on, right before it runs.

```text
your .cs files  ──compile──▶  IL in an assembly (.dll)  ──CLR + JIT──▶  native code that runs
```

This two-step model is why the same compiled app can run on different operating systems and
processors: IL is the common middle format, and each machine's CLR turns it into the right native
code. (An opt-in mode called **Native AOT** compiles ahead of time to native code with no JIT, for
faster startup — an advanced topic for later.)

### Managed code and the garbage collector

Code that runs under the CLR is called **managed code**, because the runtime *manages* important
things for you — most notably **memory**. The **garbage collector (GC)** automatically reclaims
memory your program is no longer using, so you rarely allocate or free memory by hand. This prevents
whole classes of bugs (leaks, dangling pointers) common in unmanaged languages. The trade-off: you
don't control exactly *when* cleanup happens (a later lesson covers deterministic cleanup with
`using`).

### The base class library (BCL)

You never start from nothing. The **base class library** ships thousands of ready-made types —
for text, collections, files, networking, dates, JSON, and much more — under namespaces like
`System`, `System.Collections.Generic`, and `System.IO`. Extra libraries come as **NuGet** packages,
.NET's package manager. Knowing the BCL exists (and searching it) is half of being productive.

### Modern .NET vs .NET Framework — read this twice

This is the big one. There are two related but **different** products:

- **.NET Framework** — the **original**, released in 2002. It is **Windows-only** and is now in
  **maintenance** (the last version is **4.8.1**; it still gets security fixes but no new features).
- **Modern .NET** — a **rewrite** that is cross-platform and open source. It began as **.NET Core**
  (2016). In 2020, Microsoft dropped "Core" from the name and **unified everything as .NET 5**.

To avoid confusing people, the modern line **skipped ".NET 4"** — it went from **.NET Core 3.1**
straight to **.NET 5**. So the version numbers tell you which product you're looking at: **.NET 5,
6, 7, 8, 9, 10…** are modern .NET; **.NET Framework 4.x** is the legacy one. **This course teaches
modern .NET (.NET 10).**

### Releases and support (LTS vs STS)

Modern .NET ships **one major version every November**. Releases alternate between two support
tracks:

- **LTS (Long-Term Support)** — supported for **3 years**. These are the **even-numbered** releases
  (.NET 8, **.NET 10**).
- **STS (Standard-Term Support)** — supported for **18 months**. These are the **odd-numbered**
  releases (.NET 9).

**.NET 10** is the current release: it shipped in **November 2025**, is an **LTS** release, and comes
with **C# 14**. Pick LTS when you want stability and a long support window; pick the latest (LTS or
STS) when you want the newest features.

# Key Terminology

- **.NET** — the platform: runtime + libraries + SDK + languages.
- **C#** — the primary .NET language (this course).
- **CLR (Common Language Runtime)** — the runtime that loads and executes .NET programs.
- **IL (Intermediate Language)** — CPU-independent instructions the compiler emits.
- **JIT (Just-In-Time) compiler** — turns IL into native code at run time.
- **Assembly** — a compiled `.dll` or `.exe` unit of .NET code.
- **Managed code** — code that runs under the CLR (which manages memory and safety).
- **Garbage collector (GC)** — reclaims unused managed memory automatically.
- **BCL (base class library)** — the built-in library of core .NET types.
- **NuGet** — the package manager for adding third-party libraries.

# Options and Trade-offs

| Topic | Option A | Option B | How to choose |
| ----- | -------- | -------- | ------------- |
| Which .NET? | **Modern .NET** (.NET 5+): cross-platform, open source, actively developed | **.NET Framework 4.x**: Windows-only, maintenance | Choose **modern .NET** for anything new. Framework only for maintaining old Windows apps. |
| Which release? | **LTS** (even; 3-yr support) | **STS** (odd; 18-mo support) | LTS for stability/long life; latest for newest features. |
| SDK vs Runtime | **SDK**: build + run (developers) | **Runtime**: run only (servers/users) | Install the **SDK** to develop; the runtime alone just runs finished apps. |

# Worked Example

You don't need to install anything yet — just follow the pipeline. Imagine a one-line program:

```csharp
Console.WriteLine("Hello, .NET!");
```

When you build it, the C# compiler emits **IL** into an assembly, say `hello.dll`. When you run it:

```text
1. The CLR starts and loads hello.dll.
2. The JIT compiles the IL for Console.WriteLine into native code for your CPU.
3. Your OS runs that native code; "Hello, .NET!" appears.
4. The garbage collector quietly reclaims memory as the program finishes.
```

The next lesson turns this into a real, running app on your machine.

# Real World Analogy

Think of **IL** as a **universal recipe** written in a standard notation, and the **CLR** as a
**kitchen** in each country. The same recipe (your compiled app) can be cooked in any kitchen because
each kitchen's chef (the JIT) reads the standard notation and adapts it to the local stove (your CPU
and OS). You write the recipe once; it cooks anywhere there's a .NET kitchen.

# Examples

## Example 1 — Basic: one language, many kinds of app

The same C# and .NET skills let you build very different things: a **console** tool, a **web API**
with ASP.NET Core, a **desktop** app (WPF/WinForms on Windows, or **.NET MAUI** cross-platform), a
**mobile** app (MAUI), **cloud** services, and even **games** (the Unity engine uses C#).

**Why this works:** they all target the same runtime and libraries; only the app model on top
differs.

## Example 2 — Real-world: a team picks a version

A bank starting a new service in 2026 chooses **.NET 10** because it's **LTS** — three years of
support means fewer forced upgrades and a stable base for a long-lived system.

**Why this works:** matching the support track (LTS) to the project's lifetime reduces risk and
maintenance churn.

## Example 3 — Pitfall: "it works on .NET, why won't it build?"

A tutorial's code uses a Windows-only .NET **Framework** API (say, an old `System.Web` type). A
learner on macOS using modern **.NET 10** can't build it and is baffled.

**Why this bites:** the tutorial targets the **legacy** platform. The fix is to use modern
cross-platform APIs (here, ASP.NET Core) — and to check *which* .NET a tutorial assumes before
following it.

# Common Mistakes

- **Confusing .NET Framework with modern .NET.** If docs mention `net10.0`, ASP.NET **Core**, or
  running on Linux/macOS, that's modern .NET. `System.Web`, Windows-only, `net48` ⇒ Framework.
- **Assuming C# is compiled straight to machine code.** It compiles to **IL**; the CLR JITs it.
- **Thinking the GC means you never worry about resources.** The GC handles *managed memory*; files,
  sockets, and DB connections still need deterministic cleanup (`using`, covered later).
- **Believing there was a ".NET 4" in the modern line.** There wasn't — it went 3.1 → 5.

# Best Practices

- For anything new, target **modern .NET** — the latest **LTS** (.NET 10) unless you need a specific
  newer feature.
- Learn to navigate **Microsoft Learn** and the **API reference**; it's the source of truth.
- When reading tutorials, first check the **target framework** and publication date so the APIs match.
- Prefer the **BCL and NuGet** over reinventing common functionality.

# Summary

- **.NET** is a cross-platform, open-source **platform**; **C#** is its main **language**.
- C# compiles to **IL** in an **assembly**; the **CLR** **JIT**-compiles it to native code at run time.
- The runtime provides **managed code**, automatic **garbage collection**, and a huge **BCL**.
- **Modern .NET (.NET 5+)** is cross-platform and open source; **.NET Framework 4.x** is the legacy,
  Windows-only product. The modern line skipped ".NET 4".
- One major release each **November**; **even = LTS (3 yr)**, **odd = STS (18 mo)**. **.NET 10** is
  the current **LTS**, shipping **C# 14**.

# Flash Cards

Q: What is the difference between .NET and C#?
A: .NET is the platform (runtime, libraries, SDK, tools); C# is a programming language that runs on it. F# and Visual Basic also run on .NET.

Q: What does the C# compiler produce, and what runs it?
A: It produces Intermediate Language (IL) inside an assembly (.dll/.exe). The CLR loads it and JIT-compiles the IL to native code at run time.

Q: What is "managed code"?
A: Code that runs under the CLR, which manages memory (via the garbage collector) and safety for you.

Q: How is modern .NET different from .NET Framework?
A: Modern .NET (.NET 5+, formerly .NET Core) is cross-platform and open source; .NET Framework (4.8.1) is the legacy, Windows-only product now in maintenance.

Q: Why is there no ".NET 4" in the modern line?
A: To avoid confusion with .NET Framework 4.x, the modern line went from .NET Core 3.1 straight to .NET 5.

Q: Which releases are LTS, and is .NET 10 one of them?
A: Even-numbered releases are LTS (3 years of support). Yes — .NET 10 (November 2025) is an LTS release and ships with C# 14.

# Exercises

### Easy
In your own words, write one sentence each defining: .NET, C#, the CLR, IL, and an assembly. Check
them against the Key Terminology list.

### Medium
Find three real applications or tools you use and guess which app model each might be (console, web,
desktop, mobile, game). Then look up whether any is known to be built with .NET/C#.

### Challenging
Open the official ".NET releases and support" page and note today's **supported** versions with their
support tracks (LTS/STS) and end-of-support dates. Explain why a brand-new project in 2026 would most
likely choose .NET 10.

# Further Reading

- .NET — *What is .NET? Introduction and overview*: <https://learn.microsoft.com/dotnet/core/introduction>
- .NET — *.NET releases, patches, and support*: <https://learn.microsoft.com/dotnet/core/releases-and-support>
- .NET — *A tour of the C# language*: <https://learn.microsoft.com/dotnet/csharp/tour-of-csharp/>
- .NET — *What's new in .NET 10*: <https://learn.microsoft.com/dotnet/core/whats-new/dotnet-10/overview>
- .NET — *Common Language Runtime (CLR) overview*: <https://learn.microsoft.com/dotnet/standard/clr>
