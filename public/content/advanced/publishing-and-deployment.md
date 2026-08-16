---
id: lesson-24
slug: publishing-and-deployment
title: "Publishing and Deployment"
level: advanced
order: 24
duration: 26
tags:
  - publish
  - deployment
  - self-contained
  - runtime-identifier
  - capstone
summary: "Shipping your .NET app: dotnet publish and Release builds, framework-dependent vs self-contained deployments, runtime identifiers, single-file/trimming/Native AOT, container images, and a capstone that ties the whole course together."
---

# Learning Objectives

By the end of this lesson you will be able to:

- Produce a deployable build with **`dotnet publish`** in **Release** configuration.
- Choose between **framework-dependent** and **self-contained** deployments.
- Target a platform with a **runtime identifier (RID)**.
- Recognize **single-file**, **trimming**, **Native AOT**, and **container** options.
- Combine the course's pieces in a **capstone** and ship it.

# Why It Matters

Code that only runs on your machine isn't finished. **Publishing** packages your app so it runs elsewhere
— a server, a container, another laptop. Understanding the deployment choices (does the target have .NET
installed? which OS?) is the last step to delivering real software, and it ties the whole course together.

# Concept Explanation

### From build to deployable

`dotnet build` compiles; **`dotnet publish`** produces a **self-contained folder** ready to deploy.
Always publish in **Release** (optimized) configuration for production:

```bash
dotnet publish -c Release
```

The output (under `bin/Release/net10.0/publish/`) contains your app plus everything it needs to run,
according to the options below.

### Framework-dependent vs self-contained

- **Framework-dependent (default)** — the published app contains **only your code and libraries**; the
  target machine must have the matching **.NET runtime** installed. Output is **small**.
- **Self-contained** — the app **bundles the .NET runtime** too, so it runs on machines **without** .NET
  installed. Output is **larger** but has no prerequisite.

```bash
# Self-contained for 64-bit Linux:
dotnet publish -c Release -r linux-x64 --self-contained true
```

### Runtime identifiers (RIDs)

A **runtime identifier** names a target OS + architecture, e.g. **`win-x64`**, **`linux-x64`**,
**`osx-arm64`**. You need a RID for self-contained (and single-file/AOT) publishes so the right native
bits are included.

### Single-file, trimming, and Native AOT

- **Single-file** (`-p:PublishSingleFile=true`) bundles everything into **one executable** — easy to copy.
- **Trimming** (`-p:PublishTrimmed=true`) removes unused library code to **shrink** self-contained apps.
- **Native AOT** (`-p:PublishAot=true`) compiles **ahead of time** to native code (no JIT) for **fast
  startup** and small footprint — with some limitations (e.g. restricted reflection). .NET 10 continues to
  improve AOT and trimming.

### Containers

For cloud deployment, apps are often shipped as **container images**. Modern .NET can build an image
directly (`dotnet publish -p:PublishProfile=DefaultContainer` / the SDK's container support) or you can
write a `Dockerfile`. Containers bundle app + runtime + OS deps into a portable unit.

### Configuration in production

Apps read environment-specific settings at run time. ASP.NET Core uses the **`ASPNETCORE_ENVIRONMENT`**
variable (`Development`/`Production`) to pick `appsettings.{Environment}.json`. Keep **secrets** out of
source — use environment variables or a secrets manager.

### Capstone: put it all together

You now have every piece to build and ship a small service:

1. **Model** the domain with classes/records (Lessons 8, 11).
2. **Persist** it with EF Core and a `DbContext` (Lesson 22).
3. **Expose** it as an ASP.NET Core minimal API, with services via **DI** and settings via
   **configuration** (Lessons 20, 21).
4. Use **async** for I/O and handle errors with exceptions and nullable-aware code (Lessons 16, 17, 18).
5. **Test** the logic with xUnit (Lesson 23).
6. **Publish** it (`dotnet publish -c Release`) — framework-dependent for a server with .NET, or
   self-contained/containerized otherwise — and run it in production.

That's a complete, modern .NET application, end to end.

# Key Terminology

- **`dotnet publish`** — produces a deployable build (use `-c Release`).
- **Framework-dependent** — needs .NET installed on the target; small output.
- **Self-contained** — bundles the runtime; runs without .NET installed; larger output.
- **Runtime identifier (RID)** — target OS/arch (e.g., `win-x64`, `linux-x64`, `osx-arm64`).
- **Single-file / trimming / Native AOT** — one-file bundle / remove unused code / ahead-of-time native compile.
- **Container image** — app + runtime + OS deps as a portable deployment unit.
- **`ASPNETCORE_ENVIRONMENT`** — selects environment-specific configuration.

# Options and Trade-offs

| Decision | Option A | Option B | How to choose |
| -------- | -------- | -------- | ------------- |
| Deployment | **framework-dependent** | **self-contained** | FD when the target has .NET (small, patchable centrally); SC when it might not (portable, larger). |
| Startup/size | **JIT** (default) | **Native AOT** | AOT for fast startup and small footprint (CLI tools, serverless); JIT for full framework compatibility. |
| Packaging | folder / **single-file** | **container image** | Single-file/folder for VMs and simple hosts; containers for cloud/orchestration. |
| Config | env vars / user-secrets | secrets manager | Env vars for simple setups; a managed secret store for production credentials. |

# Worked Example

Publish the same API two ways:

```bash
# 1) Framework-dependent (server already has the .NET 10 runtime) — small output:
dotnet publish -c Release
#    → bin/Release/net10.0/publish/  (run with: dotnet YourApp.dll)

# 2) Self-contained single file for Linux (no .NET needed on the target):
dotnet publish -c Release -r linux-x64 --self-contained true -p:PublishSingleFile=true
#    → one executable you can copy to the server and run directly
```

Set the environment on the server and run:

```bash
export ASPNETCORE_ENVIRONMENT=Production
./YourApp        # self-contained single file
```

The first command yields a tiny artifact for a .NET-ready host; the second yields a standalone executable
that runs anywhere, no runtime install required.

# Real World Analogy

Deployment choices are like **shipping a meal**. **Framework-dependent** is a **meal kit**: light to ship,
but the kitchen (target machine) must already have the appliances (the .NET runtime). **Self-contained**
is a **fully cooked, packaged dinner**: heavier to ship, but it needs nothing on arrival. A **container**
is the whole meal *plus its own kitchen* in one box — heaviest, but runs identically anywhere.

# Examples

## Example 1 — Basic: a Release publish

`dotnet publish -c Release` produces an optimized, framework-dependent build ready to copy to a server
that has .NET installed.

**Why this works:** Release enables optimizations; framework-dependent keeps the artifact small.

## Example 2 — Real-world: containerized microservice

A team publishes the API as a **container image** and runs it in the cloud. The image bundles the app and
runtime, so it behaves the same in dev, staging, and prod.

**Why this works:** containers eliminate "works on my machine" by shipping a consistent environment.

## Example 3 — Pitfall: shipping a Debug build (or wrong RID)

Deploying a **Debug** build (slower, unoptimized) or a self-contained build for the **wrong RID**
(`win-x64` onto a Linux box) means poor performance or an app that won't start.

**Why this bites:** Debug is for development; RIDs must match the target OS/arch. Always publish `-c
Release` with the correct `-r` RID.

# Common Mistakes

- **Publishing Debug to production.** Use `-c Release`.
- **Wrong or missing RID** for self-contained/AOT builds — it won't run on the target.
- **Assuming the target has .NET** for a framework-dependent deploy when it doesn't — use self-contained.
- **Committing secrets** in `appsettings.json` — use environment variables or a secrets manager.
- **Forgetting to set `ASPNETCORE_ENVIRONMENT`** in production, so dev settings/behaviors leak.

# Best Practices

- Always publish with **`-c Release`**; pick FD vs SC based on whether the target has .NET.
- Match the **RID** to the target OS/architecture for self-contained/AOT publishes.
- Consider **single-file/trimming/AOT** for CLI tools and services where startup/size matter.
- Use **containers** for cloud/orchestrated deployments; keep **secrets** out of source.
- Automate build → test → publish in **CI/CD** so releases are repeatable.

# Summary

- **`dotnet publish -c Release`** produces the deployable artifact.
- **Framework-dependent** needs .NET on the target (small); **self-contained** bundles the runtime (portable, larger).
- Use a **runtime identifier** for self-contained/single-file/AOT publishes; match it to the target.
- **Single-file**, **trimming**, **Native AOT**, and **containers** address size, startup, and portability.
- The **capstone** combines modeling, EF Core, a minimal API, DI/config, async, and tests — then publish and ship.

# Flash Cards

Q: What does `dotnet publish -c Release` do, and why the Release flag?
A: It produces a deployable build of the app. `-c Release` uses the optimized configuration (Debug is for development), which you want in production.

Q: What's the difference between a framework-dependent and a self-contained deployment?
A: Framework-dependent ships only your code and needs the .NET runtime installed on the target (small). Self-contained bundles the runtime so it runs without .NET installed (larger).

Q: What is a runtime identifier (RID), and give examples.
A: A name for a target OS and architecture used for self-contained/single-file/AOT publishes — e.g., win-x64, linux-x64, osx-arm64.

Q: What does Native AOT do, and one trade-off?
A: It compiles the app ahead of time to native code (no JIT) for fast startup and small size; the trade-off is some limitations, such as restricted reflection.

Q: How does ASP.NET Core know which environment it's running in?
A: The ASPNETCORE_ENVIRONMENT variable (e.g., Development/Production), which selects appsettings.{Environment}.json and related behavior.

Q: Why prefer a container image for cloud deployment?
A: It bundles the app, runtime, and OS dependencies into one portable unit, so it runs the same across dev, staging, and production.

# Exercises

### Easy
Publish any console app with `dotnet publish -c Release` and locate the `publish` folder. Run the produced
DLL with `dotnet YourApp.dll`.

### Medium
Publish the same app **self-contained** for your OS's RID with a single file
(`-r <rid> --self-contained true -p:PublishSingleFile=true`) and run the executable directly. Compare the
output size with the framework-dependent build.

### Challenging (capstone)
Assemble a small service: a minimal API (Lesson 21) backed by EF Core + SQLite (Lesson 22), with services
registered via DI and settings via configuration (Lesson 20), plus a couple of xUnit tests (Lesson 23).
Then publish it in Release and run it with `ASPNETCORE_ENVIRONMENT=Production`. Write a short note on which
deployment option you'd choose to host it and why.

# Further Reading

- .NET — *.NET application publishing overview*: <https://learn.microsoft.com/dotnet/core/deploying/>
- .NET — *Publish a .NET app with the CLI*: <https://learn.microsoft.com/dotnet/core/deploying/deploy-with-cli>
- .NET — *Runtime identifier (RID) catalog*: <https://learn.microsoft.com/dotnet/core/rid-catalog>
- .NET — *Native AOT deployment*: <https://learn.microsoft.com/dotnet/core/deploying/native-aot/>
- .NET — *Containerize a .NET app*: <https://learn.microsoft.com/dotnet/core/docker/build-container>
