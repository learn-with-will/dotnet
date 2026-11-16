---
slug: ready-to-run-and-trimming
title: "ReadyToRun and Assembly Trimming"
topic: testing-and-deployment
kind: technique
summary: "Accelerate application startup with ReadyToRun pre-compilation and shrink binary footprints using IL trimming."
tags:
  - readytorun
  - trimming
  - performance
  - binary-size
related:
  - dotnet-publish-framework-dependent
  - native-aot-compilation
  - containerizing-dotnet-apps
---

> **In one line:** Use ReadyToRun to accelerate startup times and IL trimming to eliminate unused code and shrink binary sizes.

## The idea

For cloud microservices, serverless functions, and containerized deployments, two performance metrics dominate: **cold-start latency** (startup time) and **image size** (disk/memory footprint).

.NET provides two powerful publishing technologies to optimize these metrics:

1. **ReadyToRun (R2R)** (`-p:PublishReadyToRun=true`):
   Standard .NET assemblies contain IL that is JIT-compiled at startup. ReadyToRun pre-compiles IL into native machine code ahead of time during publishing, while retaining IL as a fallback. When the app launches, the CLR executes the pre-compiled native code immediately, cutting startup latency significantly.
2. **Assembly Trimming** (`-p:PublishTrimmed=true`):
   The .NET Base Class Library is vast. A small microservice might only call 5% of available BCL methods. The .NET **Trimmer** (IL Linker) analyzes your code graph from the entry point, identifies all unused classes and methods, and strips them out of the published binaries, slashing bundle size from 80 MB down to under 20 MB!

| Optimization | Flag | Primary Impact |
|---|---|---|
| **ReadyToRun** | `-p:PublishReadyToRun=true` | Dramatically faster application startup time |
| **Trimming** | `-p:PublishTrimmed=true` | Slashes binary size by removing unused code |
| **Combined** | Both flags in `.csproj` | Fast startup with minimal container size |

> **Tip:** You can configure these optimizations permanently inside your `.csproj` file so every `dotnet publish` invocation applies them automatically.

## See it

Configure ReadyToRun and Trimming in your project file:

```xml
<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>

    <!-- Production publishing optimizations -->
    <PublishReadyToRun>true</PublishReadyToRun>
    <PublishTrimmed>true</PublishTrimmed>
  </PropertyGroup>

</Project>
```

Publish the application:

```bash
dotnet publish -c Release -r linux-x64 --self-contained
```

The published output contains trimmed native binaries optimized for rapid cloud startup.

## Go deeper

Trimming relies on static code analysis. If an application uses reflection to dynamically load types by string name (`Type.GetType("MyClass")`), the trimmer cannot deduce that the class is used and might strip it out. Modern .NET addresses this with **Trim Warnings** (e.g. `[RequiresUnreferencedCode]`), warning you during build if dynamic reflection threatens trimming integrity.

## Watch out

- Heavy reflection or dynamic code generation can break when PublishTrimmed is enabled; test trimmed builds thoroughly.
- ReadyToRun binaries are slightly larger in file size because they contain both native machine code and IL.

## Remember

- ReadyToRun pre-compiles IL to native code ahead of time for fast startup.
- Assembly trimming strips unused BCL and library code, shrinking deployment size.
- Heed compiler trim warnings to prevent reflection-based runtime errors.
