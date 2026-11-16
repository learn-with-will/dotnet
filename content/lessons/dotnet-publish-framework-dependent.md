---
slug: dotnet-publish-framework-dependent
title: "Framework-Dependent vs Self-Contained"
topic: testing-and-deployment
kind: concept
summary: "Choose between lightweight framework-dependent deployments and self-contained runtime bundles."
tags:
  - publishing
  - deployment
  - runtime
  - deployment-modes
related:
  - ready-to-run-and-trimming
  - native-aot-compilation
  - containerizing-dotnet-apps
---

> **In one line:** Deploy applications as framework-dependent (requires installed runtime) or self-contained (includes runtime).

## The idea

When you build an application with `dotnet build`, you produce development binaries in `bin/Debug`. To produce production-ready, optimized deployment artifacts, you execute **`dotnet publish -c Release`**.

.NET provides two fundamental **deployment modes**:

1. **Framework-Dependent Deployment (FDD)** (The Default):
   The published package contains *only* your application code and third-party NuGet dependencies. It relies on the target host machine having the .NET Runtime pre-installed.
   *Benefit:* Extremely small deployment size (often < 10 MB). Centralized security patching by updating the host runtime.
2. **Self-Contained Deployment (SCD)**:
   The published package bundles your application **plus the entire .NET runtime and BCL assemblies** compiled for a specific target operating system.
   *Benefit:* Zero host prerequisites. Runs on any clean machine even if .NET is not installed.
   *Trade-off:* Larger bundle size (~60–90 MB) and tied to a specific **Runtime Identifier (RID)** like `linux-x64` or `win-x64`.

| Deployment Mode | Host Prerequisite | Deployment Size | RID Required? |
|---|---|---|---|
| **Framework-Dependent** | .NET Runtime must be installed | Small (< 10 MB) | Optional |
| **Self-Contained** | None (runs on clean OS) | Larger (~70 MB) | **Yes** (`linux-x64`, `win-x64`) |

> **Watch out:** Always publish using the Release configuration: **`-c Release`**. Debug builds include debugging symbols and disable critical compiler and JIT inlining optimizations.

## See it

Publish applications in both deployment modes using the CLI:

```bash
# 1. Framework-Dependent Publish (Default, small size, requires host runtime)
dotnet publish -c Release -o ./publish-fdd

# 2. Self-Contained Publish for Linux x64 (Includes complete runtime!)
dotnet publish -c Release -r linux-x64 --self-contained true -o ./publish-scd
```

The `publish-scd` folder contains an executable that runs directly on any Linux server without installing .NET.

## Go deeper

You can package an entire applicationâ€”including all dependencies and the runtimeâ€”into a **single file executable** by adding the flag **`-p:PublishSingleFile=true`**. The .NET publisher embeds all managed assemblies into one standalone binary that extracts and executes directly in memory.

Rigorous automated unit testing with xUnit and streamlined production deployment pipelines ensure software quality throughout the application lifecycle. By isolating test units with fakes and publishing optimized native or containerized binaries, engineering teams deploy dependable .NET services to cloud environments with total confidence.

Rigorous automated unit testing with xUnit and streamlined production deployment pipelines ensure software quality throughout the application lifecycle. By isolating test units with fakes and publishing optimized native or containerized binaries, engineering teams deploy dependable .NET services to cloud environments with total confidence.

## Watch out

- Shipping Debug builds to production causes substantial performance degradation; always pass -c Release.
- Self-contained deployments require specifying a target Runtime Identifier (-r linux-x64, -r win-x64, or -r osx-arm64).

## Remember

- dotnet publish -c Release produces optimized production artifacts.
- Framework-dependent apps are small and require the .NET runtime installed on the host.
- Self-contained apps bundle the entire runtime, running on machines without any .NET installation.
