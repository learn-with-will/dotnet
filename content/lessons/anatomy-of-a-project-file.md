---
slug: anatomy-of-a-project-file
title: "SDK-Style .csproj Project Files"
topic: runtime-and-cli
kind: concept
summary: "Modern .csproj files are concise MSBuild XML documents that implicitly include source files and default settings."
tags:
  - csproj
  - msbuild
  - project-system
  - configuration
related:
  - dotnet-sdk-and-cli
  - top-level-statements
  - nuget-package-management
---

> **In one line:** SDK-style .csproj files are concise XML declarations that automatically discover source files and configure compilation.

## The idea

Every C# project is defined by a project file ending in `.csproj`. In legacy .NET Framework, project files were hundreds of lines of convoluted XML that explicitly enumerated every single `.cs` source file on disk. If two developers added files simultaneously, git merge conflicts were frequent.

Modern .NET uses **SDK-style project files**. SDK-style projects are minimal, clean, and declarative. The SDK automatically treats every `.cs` file in the folder hierarchy as part of the compilation by default (wildcard globbing).

| Element | Description | Typical Value |
|---|---|---|
| `<Project Sdk="...">` | Root element declaring SDK capabilities | `Microsoft.NET.Sdk` |
| `<TargetFramework>` | Target framework moniker (TFM) | `net10.0` |
| `<Nullable>` | Nullable reference types analysis mode | `enable` |
| `<ImplicitUsings>` | Automatically imports standard namespaces | `enable` |
| `<OutputType>` | Executable binary vs class library | `Exe` or omitted (Library) |

> **Note:** By default in modern templates, `<Nullable>enable</Nullable>` and `<ImplicitUsings>enable</ImplicitUsings>` are enabled out of the box to enforce null safety and reduce boilerplate.

## See it

Here is the entire `.csproj` file for a modern .NET 10 console application:

```xml
<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>

</Project>
```

Notice there are no references to individual code files. Adding or deleting `.cs` files on disk immediately updates the build without editing this file.

## Go deeper

When `<ImplicitUsings>enable</ImplicitUsings>` is present, the SDK generates a hidden file during build (`obj/Debug/net10.0/*.GlobalUsings.g.cs`). For a console app, this automatically imports standard namespaces including `System`, `System.Collections.Generic`, `System.IO`, `System.Linq`, and `System.Threading.Tasks`, meaning you rarely have to write repetitive `using System;` statements at the top of your files.

Understanding the interplay between the .NET compilation pipeline and host runtime mechanics empowers developers to diagnose deployment anomalies early. When assemblies are loaded into memory, the CLR verifies Intermediate Language byte sequences against type metadata before emitting optimized native machine code. This architecture decouples software authoring from physical CPU target specifications, guaranteeing reproducible execution across local workstations, cloud container hosts, and diverse continuous integration environments.

## Watch out

- Do not explicitly add <Compile Include="File.cs" /> in SDK projects; the SDK already includes all files, and duplicate entries cause build errors.
- Always specify TargetFramework in lowercase (e.g. net10.0, not Net10.0).

## Remember

- SDK-style project files are minimal and human-readable XML documents.
- Source files are discovered automatically via filesystem globbing without manual registration.
- ImplicitUsings and Nullable reduce source boilerplate and enforce type safety by default.
