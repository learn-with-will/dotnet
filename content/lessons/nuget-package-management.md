---
slug: nuget-package-management
title: "Managing Packages with NuGet"
topic: runtime-and-cli
kind: tool
summary: "NuGet is the .NET package manager for referencing and restoring third-party and community libraries."
tags:
  - nuget
  - dependencies
  - packages
  - cli
related:
  - dotnet-sdk-and-cli
  - anatomy-of-a-project-file
  - top-level-statements
---

> **In one line:** NuGet is .NET package manager for discovering, installing, and managing shared library dependencies.

## The idea

Modern software development relies on building upon battle-tested open-source libraries. **NuGet** is the official package manager for the .NET platform, hosting hundreds of thousands of packages on **nuget.org**.

When you add a package to your project, the CLI records a `<PackageReference>` inside your `.csproj` file. During the build process, the .NET SDK automatically resolves transitive dependencies, verifies package integrity, and downloads the compiled assemblies into a global local cache.

| Command | Action | Project File Mutation |
|---|---|---|
| `dotnet add package <Name>` | Installs latest stable package | Adds `<PackageReference>` |
| `dotnet remove package <Name>` | Uninstalls package dependency | Removes `<PackageReference>` |
| `dotnet list package` | Lists installed packages and updates | None (read-only inspection) |

> **Note:** NuGet packages install pre-compiled .NET assemblies along with their XML documentation and metadata. Your project compiles against those assemblies directly.

## See it

Install the popular human-friendly text formatting library `Humanizer` and use it:

```bash
# Add the package to your current project via the CLI
dotnet add package Humanizer.Core
```

In your project file, the CLI adds the dependency entry:

```xml
<ItemGroup>
  <PackageReference Include="Humanizer.Core" Version="2.14.1" />
</ItemGroup>
```

Now call the library's extension methods directly in your C# code:

```csharp
using Humanizer;

DateTime past = DateTime.UtcNow.AddHours(-3);
Console.WriteLine(past.Humanize()); // Outputs: "3 hours ago"
```

## Go deeper

NuGet utilizes a global packages cache located in `~/.nuget/packages` on Linux/macOS and `%USERPROFILE%\.nuget\packages` on Windows. If five different local projects reference `Humanizer.Core 2.14.1`, NuGet only downloads the binary once to your machine and links to it during compilation, conserving disk space and speeding up builds.

Understanding the interplay between the .NET compilation pipeline and host runtime mechanics empowers developers to diagnose deployment anomalies early. When assemblies are loaded into memory, the CLR verifies Intermediate Language byte sequences against type metadata before emitting optimized native machine code. This architecture decouples software authoring from physical CPU target specifications, guaranteeing reproducible execution across local workstations, cloud container hosts, and diverse continuous integration environments.

Understanding the interplay between the .NET compilation pipeline and host runtime mechanics empowers developers to diagnose deployment anomalies early. When assemblies are loaded into memory, the CLR verifies Intermediate Language byte sequences against type metadata before emitting optimized native machine code. This architecture decouples software authoring from physical CPU target specifications, guaranteeing reproducible execution across local workstations, cloud container hosts, and diverse continuous integration environments.

## Watch out

- Avoid installing unverified or abandoned packages; verify download statistics and source repository maintenance on nuget.org.
- Watch out for version mismatches between packages targeting older .NET versions and your target framework.

## Remember

- NuGet is the standard package manager for the entire .NET ecosystem.
- Packages are registered as PackageReference nodes inside .csproj files.
- Dependencies are cached globally on your machine to optimize build times and disk usage.
