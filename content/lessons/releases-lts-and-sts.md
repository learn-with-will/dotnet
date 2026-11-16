---
slug: releases-lts-and-sts
title: "Release Cadence and Support Tracks"
topic: runtime-and-cli
kind: concept
summary: ".NET ships every November, alternating three-year Long-Term Support with 18-month Standard-Term Support."
tags:
  - releases
  - lts
  - sts
  - lifecycle
related:
  - modern-dotnet-vs-framework
  - dotnet-sdk-and-cli
  - dotnet-platform-and-csharp
---

> **In one line:** New major .NET versions ship annually each November, alternating between 3-year LTS and 18-month STS support tracks.

## The idea

Modern .NET follows a predictable, transparent release cadence. A new major version of the runtime and SDK ships **every year in November**.

Releases alternate between two distinct support classifications:
- **Long-Term Support (LTS)**: Released in **even-numbered years** (.NET 8, .NET 10). LTS releases receive **3 years** of active servicing and monthly security updates. Enterprise organizations typically standardize their production workloads on LTS releases.
- **Standard-Term Support (STS)** (formerly Current): Released in **odd-numbered years** (.NET 9, .NET 11). STS releases receive **18 months** of active support (covering 6 months after the subsequent release ships). STS releases allow teams to adopt bleeding-edge language features and performance innovations early.

| Version | Release Date | Support Track | Supported Until |
|---|---|---|---|
| **.NET 8** | November 2023 | LTS | November 2026 |
| **.NET 9** | November 2024 | STS | May 2026 |
| **.NET 10** | November 2025 | LTS | November 2028 |
| **.NET 11** | November 2026 | STS | May 2028 |

> **Note:** Upgrading between modern .NET releases is designed to be seamless. In most projects, upgrading simply requires updating the `<TargetFramework>` moniker in the project file and running `dotnet build`.

## See it

You can inspect the installed .NET SDKs and runtimes on your machine at any time using the CLI:

```bash
# List all installed SDK versions
dotnet --list-sdks

# List all installed runtime versions
dotnet --list-runtimes
```

The output displays installed versions and their installation paths, verifying whether your system has the active LTS or STS builds.

## Go deeper

Microsoft provides a `global.json` file mechanism to pin the exact SDK version used by an entire development team or CI/CD pipeline. Placing a `global.json` file in your repository root guarantees that all developers and build agents compile code using the exact same SDK patch version, preventing build discrepancies.

Understanding the interplay between the .NET compilation pipeline and host runtime mechanics empowers developers to diagnose deployment anomalies early. When assemblies are loaded into memory, the CLR verifies Intermediate Language byte sequences against type metadata before emitting optimized native machine code. This architecture decouples software authoring from physical CPU target specifications, guaranteeing reproducible execution across local workstations, cloud container hosts, and diverse continuous integration environments.

## Watch out

- Do not keep production applications on STS releases past their 18-month lifecycle, as they cease receiving security patches.
- Remember that even-numbered releases are LTS and odd-numbered releases are STS; do not invert them.

## Remember

- Modern .NET ships a new major release every year in November.
- Even releases are LTS (supported for 3 years); odd releases are STS (supported for 18 months).
- .NET 10 is the current LTS release, supported through November 2028.
