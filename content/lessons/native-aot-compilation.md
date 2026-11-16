---
slug: native-aot-compilation
title: "Native AOT Compilation"
topic: testing-and-deployment
kind: concept
summary: "Compile .NET applications directly into native machine code for instant startup and low memory usage without a JIT."
tags:
  - native-aot
  - aot
  - compilation
  - zero-jit
related:
  - dotnet-publish-framework-dependent
  - ready-to-run-and-trimming
  - containerizing-dotnet-apps
---

> **In one line:** Native AOT compiles .NET applications directly into standalone native machine binaries with zero JIT overhead.

## The idea

Traditionally, .NET applications require the CLR runtime engine to JIT-compile Intermediate Language during execution. While Tiered Compilation makes JIT fast, JIT compilation consumes CPU cycles and memory at startup.

**Native AOT (Ahead-Of-Time)** compilation transforms the deployment model. When published with **`-p:PublishAot=true`**, the .NET SDK compiles your C# application and necessary runtime services directly into an operating-system-specific **native machine binary** (like a C++ or Rust binary).

Key characteristics of Native AOT:
- **Instantaneous Startup**: No JIT compilation at run time; executes native CPU instructions immediately.
- **Minimal Memory (Working Set)**: Drops memory usage dramatically by eliminating JIT data structures.
- **Zero JIT Overhead**: Small, self-contained binary with no separate runtime dependencies.
- **Security**: No writable executable memory pages needed for JIT, hardening against certain exploit classes.

| Trait | Standard JIT (.NET) | Native AOT (.NET) |
|---|---|---|
| **Compilation** | JIT compiles IL at run time | Native compiler compiles to machine code at build |
| **Startup Latency** | Tens to hundreds of milliseconds | Sub-millisecond (instant) |
| **Runtime Engine** | Full CLR with JIT | Minimal runtime stripped of JIT |
| **Dynamic Reflection** | Fully supported | Restricted (requires compile-time source generators) |

> **Tip:** Minimal APIs, ASP.NET Core, and EF Core SQLite/PostgreSQL are fully optimized for Native AOT. Use JSON Source Generators for reflection-free serialization.

## See it

Publish a Minimal API web service with Native AOT:

```xml
<!-- Project file configured for Native AOT -->
<Project Sdk="Microsoft.NET.Sdk.Web">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <PublishAot>true</PublishAot>
  </PropertyGroup>
</Project>
```

Publish via the command line:

```bash
# Publish as a standalone Native AOT binary for Linux
dotnet publish -c Release -r linux-x64
```

The output is a single native binary (under 15 MB) that launches in ~5 milliseconds.

## Go deeper

Because Native AOT eliminates the JIT compiler, technologies that emit new IL at run time (such as `System.Reflection.Emit` or `Assembly.Load`) cannot function. Modern .NET libraries use **C# Source Generators** to generate serializers, dependency injection mappings, and regex engines at compile time, allowing full functionality under Native AOT.

Rigorous automated unit testing with xUnit and streamlined production deployment pipelines ensure software quality throughout the application lifecycle. By isolating test units with fakes and publishing optimized native or containerized binaries, engineering teams deploy dependable .NET services to cloud environments with total confidence.

## Watch out

- Native AOT does not support runtime IL generation (Reflection.Emit) or un-annotated dynamic reflection.
- Native AOT compilation requires the host platform C++ build tools (Visual Studio C++ tools on Windows, clang/gcc on Linux).

## Remember

- Native AOT compiles C# directly into native machine code ahead of time.
- Eliminates JIT compilation, providing instant startup and low memory usage.
- Pair Native AOT with JSON Source Generators for zero-reflection cloud microservices.
