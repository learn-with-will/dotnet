---
slug: dotnet-sdk-and-first-app
title: "The .NET SDK and CLI"
topic: getting-started
kind: task
summary: "Install the .NET 10 SDK, run single-file C# apps with dotnet run, and scaffold console projects with top-level statements."
goal: "Verify your .NET 10 SDK install, run a file-based C# app directly, and scaffold a standard console project."
requires: [dotnet-platform-and-csharp]
aliases: [dotnet-sdk-and-cli, top-level-statements]
api: ["dotnet run", "dotnet new console", "dotnet build"]
tags: [cli, sdk, tooling, top-level-statements]
related: [dotnet-platform-and-csharp, projects-and-nuget]
---
## Why you need it

> **Key idea:** The **.NET SDK** gives you the compiler, templates, and **`dotnet` CLI** to run C# from any terminal.

To run Corner Café programs on your machine, you need more than the runtime alone. The runtime executes compiled apps, while the **.NET SDK** (Software Development Kit) lets you create, build, test, and publish them.

> **.NET SDK:** the developer toolkit containing the C# compiler, MSBuild engine, project templates, and the dotnet CLI.

> **Terminal:** a text window where you type commands and press Enter to run them.

## Installing and checking your SDK

> **Key idea:** Run **`dotnet --version`** in your terminal to confirm .NET 10 is ready.

Download the **.NET 10 SDK** from `dotnet.microsoft.com` (or install it with `winget`, `brew`, or your Linux package manager). Then open a terminal and verify the version:

```bash
dotnet --version
```

```text
10.0.401
```

You drive the entire app lifecycle through `dotnet` subcommands:

| Command | Purpose |
|---|---|
| `dotnet new console -o Name` | Create a new console app folder |
| `dotnet build` | Compile C# code into a `.dll` assembly |
| `dotnet run` | Build and run the app right away |
| `dotnet test` | Run automated unit tests |
| `dotnet publish` | Package optimized files for deployment |

## Running a single C# file in .NET 10

> **Key idea:** Since **.NET 10**, you can run a single `.cs` file directly with **`dotnet run File.cs`** without creating a project folder first.

When you want to test a small Corner Café script quickly, write a `.cs` file using **top-level statements** and run it in one step.

> **Top-level statements:** C# code written directly at the top of `Program.cs` without wrapping it inside a `class Program` and `Main` method.

```csharp
// MenuApp.cs
Console.WriteLine("Welcome to Corner Café!");
Console.WriteLine("Espresso: $3.00");
```

```bash
dotnet run MenuApp.cs
```

```text
Welcome to Corner Café!
Espresso: $3.00
```

Behind the scenes, the compiler generates the `Main` entry point for you. Top-level statements are allowed in only one file per project.

## Scaffolding a full console project

> **Key idea:** Use **`dotnet new console`** when your app grows beyond one quick script.

For multi-file apps, create a project folder with `dotnet new console`:

```bash
dotnet new console -o CafeConsole
cd CafeConsole
dotnet run
```

```text
Hello, World!
```

The template creates two files: `Program.cs` (your code) and `CafeConsole.csproj` (your project settings).

> **You might think:** You must run `dotnet restore` and `dotnet build` manually before every `dotnet run`.
>
> **Actually:** `dotnet run` automatically restores packages and rebuilds changed files before launching your app.

## Try it

**Step 1.** Create `MenuApp.cs` in an empty folder, or scaffold a project with `dotnet new console -o CafeConsole`.

**Step 2.** Replace the contents with the Corner Café greeting:

```csharp
// Program.cs
string cafeName = "Corner Café";
Console.WriteLine($"Open now: {cafeName}");
Console.WriteLine("Today's special: Oat Latte ($4.75)");
```

**Step 3.** Run `dotnet run` (or `dotnet run MenuApp.cs`) and confirm both lines print cleanly.

## Common mistakes

- **Running `dotnet run` inside an empty folder.** Without a `.csproj` file or a `.cs` filename argument, the CLI stops with `Couldn't find a project to run.` Move into the project folder or pass `--project`.
- **Installing only the .NET Runtime instead of the SDK.** The runtime cannot compile C# code. Run `dotnet --list-sdks` to verify an SDK is installed.
- **Putting top-level statements after a class declaration.** Writing `class Drink { }` above `Console.WriteLine("Espresso");` fails with `error CS8803: Top-level statements must precede namespace and type declarations.` Put top-level statements first.

## Recap

- The .NET SDK includes the C# compiler, templates, and the unified `dotnet` CLI.
- Check your setup with `dotnet --version`.
- In .NET 10, `dotnet run MenuApp.cs` executes a single `.cs` file directly without a project file.
- Use `dotnet new console -o Name` and `dotnet run` for multi-file projects, keeping top-level statements before any type declarations.

**You can now create and run C# programs from the terminal.** Next, lesson 1.3 explains `.csproj` project files and how NuGet adds third-party packages.
