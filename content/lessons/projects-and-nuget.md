---
slug: projects-and-nuget
title: "Projects, files and NuGet packages"
topic: getting-started
kind: task
summary: "Read SDK-style .csproj project files, understand ImplicitUsings and Nullable defaults, and install NuGet packages with dotnet add package."
goal: "Read an SDK-style .csproj file, organize multi-file C# projects, and install NuGet packages safely."
requires: [dotnet-sdk-and-first-app]
aliases: [anatomy-of-a-project-file, nuget-package-management]
api: [".csproj", "dotnet add package", "PackageReference"]
tags: [csproj, msbuild, nuget, sdk]
related: [dotnet-sdk-and-first-app, built-in-types]
---
## Why you need it

> **Key idea:** Modern **`.csproj`** files are short XML manifests that tell **.NET** what version to target and which **NuGet** libraries to include.

As Corner Café grows, one `.cs` file is not enough. You will organize files across folders, pick a target .NET version, and reuse tested community libraries for tasks like date formatting or unit testing.

The `.csproj` file coordinates all of that for MSBuild and the `dotnet` CLI.

> **Project file (`.csproj`):** an XML configuration file that defines a C# project's SDK, target framework, compiler defaults, and external package dependencies.

## Anatomy of an SDK-style `.csproj`

> **Key idea:** Modern SDK-style project files include all `.cs` files in the folder automatically, so they stay only a few lines long.

When you ran `dotnet new console -o CafeConsole`, the SDK generated this exact file:

```xml
<!-- CafeConsole.csproj -->
<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>

</Project>
```

Each element has a clear job:

| Setting | Meaning |
|---|---|
| `Sdk="Microsoft.NET.Sdk"` | Imports standard C# build rules and includes every `.cs` file nearby |
| `<OutputType>Exe</OutputType>` | Builds a runnable app instead of a reusable library |
| `<TargetFramework>net10.0</TargetFramework>` | Targets .NET 10, which also selects **C# 14** by default |
| `<ImplicitUsings>enable</ImplicitUsings>` | Auto-imports common namespaces like `System` and `System.Collections.Generic` |
| `<Nullable>enable</Nullable>` | Turns on compile-time null safety warnings |

> **You might think:** You must list every new `.cs` file inside `.csproj` by hand like older .NET Framework projects required.
>
> **Actually:** SDK-style projects automatically compile every `.cs` file in the project directory and subfolders (skipping `bin/` and `obj/`).

## Adding libraries with NuGet

> **Key idea:** **NuGet** is the official .NET package manager; add packages with **`dotnet add package`**.

> **NuGet:** the official package manager and registry (`nuget.org`) for .NET libraries.

Suppose Corner Café wants friendly text like `"1 hour"` or title-cased drink names. Install the `Humanizer.Core` package from inside your project folder:

```bash
dotnet add package Humanizer.Core
```

That command downloads the package and adds a `<PackageReference>` line inside `CafeConsole.csproj`:

```xml
<!-- CafeConsole.csproj -->
  <ItemGroup>
    <PackageReference Include="Humanizer.Core" Version="3.0.10" />
  </ItemGroup>
```

For quick single-file `.NET 10` apps without a `.csproj`, you can even add a package directive right at the top of the `.cs` file: `#:package Humanizer.Core@3.0.10`.

## Try it

**Step 1.** Inside `CafeConsole`, add `Humanizer.Core`:

```bash
dotnet add package Humanizer.Core
```

**Step 2.** Update `Program.cs` and run `dotnet run`:

```csharp
// Program.cs
using Humanizer;

int cupsSold = 42;
TimeSpan openDuration = TimeSpan.FromMinutes(90);

Console.WriteLine("espresso".Humanize(LetterCasing.Title));
Console.WriteLine($"Sold {cupsSold} cups in {openDuration.Humanize()}.");
```

**Result:**

```text
Espresso
Sold 42 cups in 1 hour.
```

## Common mistakes

- **Deleting `<TargetFramework>net10.0</TargetFramework>`.** Without a target framework, MSBuild stops with `error NETSDK1013: The TargetFramework value '' was not recognized.` Keep `net10.0` set.
- **Committing `bin/` and `obj/` folders to Git.** Those folders hold temporary build artifacts and local machine paths. Always ignore `bin/` and `obj/` in `.gitignore` (or generate one with `dotnet new gitignore`).
- **Using a package without `using` its namespace.** Installing `Humanizer.Core` downloads the library, but calling `.Humanize()` still fails with `error CS1061` until you add `using Humanizer;`.

## Recap

- SDK-style `.csproj` files use concise MSBuild XML and auto-include `.cs` files in the folder.
- `<TargetFramework>net10.0</TargetFramework>` targets .NET 10 and defaults the compiler to C# 14.
- `ImplicitUsings` and `Nullable` are enabled by default in new projects.
- Use `dotnet add package <Name>` to add `<PackageReference>` entries from NuGet, and ignore `bin/` and `obj/` in version control.

**You have finished chapter 1.** Next, chapter 2 explores C# variables, built-in types, exact `decimal` money math, and how values behave in memory.
