---
slug: dotnet-sdk-and-cli
title: "The .NET SDK and CLI Commands"
topic: runtime-and-cli
kind: tool
summary: "The dotnet CLI drives the entire lifecycle with new, build, run, test, and publish commands."
tags:
  - cli
  - sdk
  - tooling
  - commands
related:
  - anatomy-of-a-project-file
  - top-level-statements
  - nuget-package-management
---

> **In one line:** The dotnet command-line interface provides unified commands for scaffolding, building, running, and publishing .NET apps.

## The idea

The **.NET SDK** (Software Development Kit) is the comprehensive toolset used to write, compile, test, and package applications. The SDK includes the C# compiler, MSBuild build engine, NuGet client, and the unified **`dotnet` command-line interface (CLI)**.

Developers do not need heavy IDEs to build .NET applications; the entire application lifecycle can be driven from the terminal using standard, predictable `dotnet` subcommands.

| Command | Purpose | Output |
|---|---|---|
| `dotnet new <template>` | Scaffolds a new project from a template | Source code and `.csproj` |
| `dotnet restore` | Downloads dependencies from NuGet | `obj/project.assets.json` |
| `dotnet build` | Compiles C# into an assembly | `bin/Debug/net10.0/*.dll` |
| `dotnet run` | Builds and immediately executes the app | Console process execution |
| `dotnet test` | Executes automated test suites | Test execution results |
| `dotnet publish` | Produces optimized deployment binaries | `bin/Release/publish/` |

> **Tip:** `dotnet run` and `dotnet build` automatically execute `dotnet restore` behind the scenes, so you rarely need to invoke restore manually.

## See it

Scaffold and run a brand-new console application from your terminal in three commands:

```bash
# Create a new console application in a folder named HelloDotNet
dotnet new console -o HelloDotNet

# Navigate into the project directory
cd HelloDotNet

# Compile and run the application
dotnet run
```

The terminal outputs `Hello, World!`. The CLI manages compiling the C# code, resolving internal references, and hosting the runtime process.

## Go deeper

The .NET CLI is extensible through **.NET Tools**. By running `dotnet tool install -g <toolname>`, developers can install CLI utilities published by Microsoft and the community, such as `dotnet-ef` for Entity Framework Core migrations, `dotnet-dump` for memory analysis, and `dotnet-format` for automated style linting.

Understanding the interplay between the .NET compilation pipeline and host runtime mechanics empowers developers to diagnose deployment anomalies early. When assemblies are loaded into memory, the CLR verifies Intermediate Language byte sequences against type metadata before emitting optimized native machine code. This architecture decouples software authoring from physical CPU target specifications, guaranteeing reproducible execution across local workstations, cloud container hosts, and diverse continuous integration environments.

Understanding the interplay between the .NET compilation pipeline and host runtime mechanics empowers developers to diagnose deployment anomalies early. When assemblies are loaded into memory, the CLR verifies Intermediate Language byte sequences against type metadata before emitting optimized native machine code. This architecture decouples software authoring from physical CPU target specifications, guaranteeing reproducible execution across local workstations, cloud container hosts, and diverse continuous integration environments.

## Watch out

- The .NET Runtime only executes pre-compiled binaries; you must install the .NET SDK on development and build machines.
- Always run dotnet commands from the directory containing the .csproj file or pass the project path explicitly.

## Remember

- The .NET SDK includes the compiler, build tools, and the unified dotnet CLI.
- dotnet new, build, run, test, and publish cover the complete application lifecycle.
- dotnet run automatically restores dependencies and compiles code before execution.
