---
slug: publishing-and-aot
title: "Publish modes, trimming and Native AOT"
topic: publishing-and-shipping
kind: task
summary: "Ship .NET apps as framework-dependent or self-contained binaries, speed up startup with ReadyToRun and trimming, and compile native binaries with Native AOT."
goal: "Choose between framework-dependent, self-contained, ReadyToRun, trimmed, and Native AOT publish modes with dotnet publish."
requires: [debugging-dotnet-apps]
aliases: [dotnet-publish-framework-dependent, ready-to-run-and-trimming, native-aot-compilation]
api: ["dotnet publish", "PublishReadyToRun", "PublishAot"]
tags: [publishing, deployment, aot, trimming]
related: [containerizing-dotnet, system-text-json]
---
## Why you need it

> **Key idea:** **`dotnet publish -c Release`** produces optimized deployment files—ranging from tiny framework-dependent `.dll`s to standalone **Native AOT** executables with zero JIT warm-up.

When Corner Café ships an internal CLI or cloud API, you decide whether the target machine already has the .NET 10 runtime installed or needs everything bundled into one self-contained binary.

## Choosing a publish mode

```tree
Where will your .NET app run?
  Target server already has .NET 10 runtime -> Framework-dependent (smallest output) @green
  Target machine has no .NET runtime installed
    Need full reflection compatibility -> Self-contained + PublishReadyToRun @blue
    Want smallest self-contained size -> Self-contained + PublishTrimmed @amber
    Want instant startup and tiny memory (no JIT) -> Native AOT (PublishAot) @primary
```

| Publish Mode | Command / `.csproj` Property | Runtime needed on target? | Trade-off |
|---|---|---|---|
| **Framework-dependent** | `dotnet publish -c Release` | Yes (.NET 10 Runtime) | Smallest download, shares security patches |
| **Self-contained** | `-r linux-x64 --self-contained` | No | Bundles runtime (~60+ MB before trimming) |
| **ReadyToRun (R2R)** | `<PublishReadyToRun>true</PublishReadyToRun>` | Depends on mode | Pre-JITs IL for faster cold start, larger binary |
| **Native AOT** | `<PublishAot>true</PublishAot>` | No | Instant startup, no JIT; requires trim/AOT-safe code |

```xml
<!-- CafeService.csproj -->
<Project Sdk="Microsoft.NET.Sdk.Web">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <PublishAot>true</PublishAot>
  </PropertyGroup>
</Project>
```

> **You might think:** Turning on `<PublishTrimmed>true</PublishTrimmed>` or `<PublishAot>true</PublishAot>` works seamlessly with every NuGet package and reflection call.
>
> **Actually:** Trimming and Native AOT remove unused code at publish time and disallow runtime code generation. Libraries using runtime reflection (such as non-source-generated JSON serialization) emit `IL2026` / `IL3050` warnings and can fail unless you switch to source generators (`JsonSerializerContext`, `[LoggerMessage]`).

## Try it

**Step 1.** Run a Release framework-dependent publish in any console or web project:

```bash
dotnet publish -c Release -o ./pub
```

**Step 2.** Inspect `./pub` to see the optimized `.dll` assemblies and `.deps.json`, then try `dotnet publish -c Release -r win-x64 --self-contained -o ./pub-self` (or `linux-x64`) to compare output files.

## Common mistakes

- **Shipping `bin/Debug` builds to production.** Debug builds skip optimizations and keep extra checks; always deploy `dotnet publish -c Release`.
- **Ignoring `IL2026` / `IL3050` trim/AOT analyzer warnings.** Fix every trim/AOT warning—using `JsonSerializerContext` instead of reflection `JsonSerializer.Serialize(obj)`—before publishing with `PublishAot`.
- **Trying to cross-compile Native AOT from Windows to Linux directly.** Native AOT requires the target OS's native linker and toolchain (for example, building Linux AOT binaries inside a Linux container or CI runner).

## Recap

- Default `dotnet publish -c Release` creates small framework-dependent deployments when the host already has .NET 10.
- Add `--self-contained -r <rid>` when the target machine has no .NET runtime installed.
- Enable `PublishReadyToRun` for faster cold starts, or `PublishTrimmed` / `PublishAot` for minimal footprint and instant startup.
- Pair Native AOT with source generators (`JsonSerializerContext`, `[LoggerMessage]`) and resolve all `IL2026`/`IL3050` warnings.

**You now know how to publish .NET binaries for different environments.** Next, lesson 20.2 packages .NET apps into lean, non-root Linux containers.
