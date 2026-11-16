---
slug: clr-il-and-jit
title: "Intermediate Language and the JIT"
topic: runtime-and-cli
kind: concept
summary: "C# compiles into Intermediate Language before the CLR JIT-compiles it to native machine code."
tags:
  - clr
  - il
  - jit
  - compilation
related:
  - dotnet-platform-and-csharp
  - managed-code-and-gc
  - modern-dotnet-vs-framework
---

> **In one line:** C# compiles to CPU-independent Intermediate Language, which the CLR Just-In-Time compiler translates into native CPU instructions at run time.

## The idea

When you build a C# project using the compiler (`csc`), it does not produce raw machine-specific CPU instructions like x64 or ARM64 assembly. Instead, it emits **Common Intermediate Language (CIL or IL)**. This IL is packaged inside an **assembly** (typically a `.dll` file, or an executable wrapper `.exe`).

When you launch the program, the **Common Language Runtime (CLR)** loads the assembly. The CLR contains a **Just-In-Time (JIT) compiler** that compiles IL methods into native machine code directly in memory right before each method executes for the first time.

| Step | Responsible Component | Artifact Created |
|---|---|---|
| **Compilation** | C# Compiler (`dotnet build`) | Intermediate Language (IL) in `.dll` |
| **Assembly Load** | CLR Assembly Loader | Assembly metadata loaded in memory |
| **JIT Compilation** | RyuJIT (CLR JIT Engine) | Native machine instructions in RAM |
| **Execution** | Host CPU (Intel, AMD, ARM) | Application process execution |

> **Note:** Because IL is processor-agnostic, the exact same compiled `.dll` assembly can run without recompilation on an x64 Linux server, an ARM64 Apple Silicon Mac, or a 64-bit Windows PC.

## See it

Consider how a simple addition method compiles to IL:

```csharp
public static class Calculator
{
    public static int Add(int a, int b) => a + b;
}
```

The C# compiler emits the following Intermediate Language instructions:

```text
.method public static int32 Add(int32 a, int32 b) cil managed
{
    .maxstack 2
    ldarg.0      // Load argument a onto evaluation stack
    ldarg.1      // Load argument b onto evaluation stack
    add          // Add top two stack values
    ret          // Return sum
}
```

When invoked, RyuJIT translates these four IL instructions into native `add eax, edx` assembly.

## Go deeper

RyuJIT performs sophisticated runtime optimizations, including method inlining, loop unrolling, and Tiered Compilation. Under Tiered Compilation, the CLR compiles code quickly at Tier 0 (minimal optimizations) to achieve rapid startup. If a method is called frequently ("hot path"), the CLR re-compiles it at Tier 1 with aggressive profile-guided optimizations (PGO) tailored to actual hardware registers.

## Watch out

- Intermediate Language is not bytecode interpreted line-by-line; JIT compiles methods to real native machine code before execution.
- Decompilers can inspect IL easily; use trimming, obfuscation, or Native AOT if proprietary IP protection is critical.

## Remember

- C# compiles to Intermediate Language (IL) stored in standard .NET assemblies.
- The CLR Just-In-Time compiler (RyuJIT) converts IL to native CPU instructions upon execution.
- Tiered compilation balances instant application startup with deep runtime hardware optimizations.
