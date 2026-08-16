---
id: lesson-02
slug: setup-and-your-first-app
title: "Setup and Your First App"
level: beginner
order: 2
duration: 20
tags:
  - sdk
  - dotnet-cli
  - project
  - csproj
  - nuget
summary: "Install the .NET SDK and use the dotnet CLI to create, run, and build your first console app — plus the anatomy of an SDK-style .csproj, top-level statements, implicit usings, and adding a NuGet package."
---

# Learning Objectives

By the end of this lesson you will be able to:

- Install the **.NET SDK** and verify it with `dotnet --info`.
- Use the **`dotnet` CLI** to create, run, and build a program.
- Read an **SDK-style `.csproj`** file and know what `TargetFramework`, `ImplicitUsings`, and `Nullable` do.
- Explain **top-level statements** and how `Program.cs` runs without an explicit `Main`.
- Add a third-party library with **NuGet**.

# Why It Matters

You learn programming by running code, not just reading it. The .NET SDK and its command-line tool,
`dotnet`, are all you need to go from an empty folder to a running app in under a minute — on any
operating system, in any editor. Everything else in this course builds on this loop: **write → run →
see the result**.

# Concept Explanation

### Install the SDK (not just the runtime)

Download the **.NET SDK** from the official downloads page and install it. There are two things you
can install:

- The **SDK** — everything to **build and run** apps (compiler, CLI, templates). Developers want this.
- The **runtime** — only enough to **run** finished apps. Servers and end users need only this.

Install the **SDK** (it includes the runtime). Then open a terminal and check:

```bash
dotnet --version
dotnet --info
```

`--version` prints the SDK version (e.g. `10.0.x`); `--info` prints more detail, including the
runtimes installed. If these work, you're ready.

### The `dotnet` CLI

The `dotnet` command is your main tool. The commands you'll use constantly:

```bash
dotnet new <template>   # create a project from a template (e.g. console, web, classlib)
dotnet run              # build and run the project in the current folder
dotnet build            # compile without running
dotnet add package <name>   # add a NuGet package
dotnet test             # run tests
dotnet publish          # produce a deployable build (later lesson)
```

### Create and run your first app

```bash
dotnet new console -o Hello
cd Hello
dotnet run
```

`dotnet new console -o Hello` scaffolds a console project in a new `Hello` folder. `dotnet run`
builds and runs it, printing:

```text
Hello, World!
```

That's a complete .NET program.

### Anatomy of the project

Two files matter at first:

**`Hello.csproj`** — the project file, written in **MSBuild XML**. Modern projects are **SDK-style**:
short and readable.

```xml
<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>

</Project>
```

- **`TargetFramework`** — which .NET you build for. `net10.0` is the **Target Framework Moniker (TFM)**
  for .NET 10, and it sets the default C# version to **14**.
- **`ImplicitUsings`** — when `enable`, common namespaces (like `System`) are imported automatically,
  so you don't write `using System;` at the top of every file.
- **`Nullable`** — when `enable`, turns on nullable-reference-type warnings (a whole lesson later).

**`Program.cs`** — your code:

```csharp
Console.WriteLine("Hello, World!");
```

### Top-level statements

Notice `Program.cs` has no `class Program` and no `static void Main`. Since **C# 9**, a file can use
**top-level statements**: you write the statements directly and the compiler generates the `Main`
method and entry-point class for you. Command-line arguments are available as a magic `args` array.
It's the same program — just less ceremony, which is great for learning.

### Add a NuGet package

Most real apps use libraries from **NuGet**, .NET's package gallery. For example:

```bash
dotnet add package Humanizer
```

This adds a `<PackageReference Include="Humanizer" Version="..." />` line to your `.csproj` and
downloads the package. Then use it:

```csharp
using Humanizer;

Console.WriteLine(TimeSpan.FromDays(2).Humanize());  // "2 days"
```

### Bonus: run a single file

.NET 10 added **file-based apps**: you can run a lone `.cs` file with no project at all —
`dotnet run app.cs`. Handy for quick experiments and scripts.

# Key Terminology

- **SDK (Software Development Kit)** — the full toolset to build and run .NET apps.
- **Runtime** — the minimal components needed only to *run* an app.
- **`dotnet` CLI** — the command-line tool that drives everything.
- **Project** — a unit that builds into one assembly, described by a `.csproj` file.
- **`.csproj`** — the MSBuild XML project file (SDK-style = the short modern format).
- **TFM (Target Framework Moniker)** — a short name for the target, e.g. `net10.0`.
- **Top-level statements** — writing program statements without an explicit `Main`.
- **Implicit usings** — common namespaces imported automatically.
- **NuGet** — the .NET package manager and gallery.
- **Solution (`.sln`)** — an optional grouping of multiple projects.

# Options and Trade-offs

| Choice | Option A | Option B | How to choose |
| ------ | -------- | -------- | ------------- |
| Install | **SDK** | **Runtime only** | SDK to develop; runtime for machines that only run apps. |
| Entry point | **Top-level statements** | Explicit `static Main` | Top-level for simple apps/learning; explicit `Main` when you want the classic structure or multiple methods in `Program`. |
| Editor | **Visual Studio** (Windows/Mac) | **VS Code** / any editor + CLI | VS for a full IDE; VS Code + `dotnet` is light and cross-platform. Both use the same SDK. |

# Worked Example

A complete first session, start to finish:

```bash
dotnet new console -o Greeter
cd Greeter
dotnet run
```

```text
Hello, World!
```

Now edit `Program.cs`:

```csharp
Console.Write("What's your name? ");
string? name = Console.ReadLine();
Console.WriteLine($"Hello, {name}! Welcome to .NET.");
```

Run again with `dotnet run`, type your name, and see the greeting. You've edited and re-run a real
program — the core loop you'll repeat all course long.

# Real World Analogy

The **SDK** is a fully equipped **workshop**: tools, workbench, and raw materials to *build* things.
The **runtime** is the single **appliance** a customer needs to *use* the finished product. You, the
builder, install the workshop (SDK); the people running your app only need the appliance (runtime).

# Examples

## Example 1 — Basic: scaffold and run

`dotnet new console -o Demo && cd Demo && dotnet run` gives you a running program in three commands.
No boilerplate to write by hand.

**Why this works:** templates + the CLI remove setup friction so you can focus on code.

## Example 2 — Real-world: pull in a library

Instead of writing date-formatting code yourself, `dotnet add package Humanizer` and call
`.Humanize()`. Thousands of vetted packages exist on NuGet for exactly this reason.

**Why this works:** reusing well-tested libraries is faster and safer than reinventing them.

## Example 3 — Pitfall: wrong folder or runtime-only machine

Running `dotnet run` in a folder with no `.csproj` fails ("couldn't find a project"). And a server
with only the **runtime** installed can't `dotnet build`. 

**Why this bites:** `dotnet run`/`build` are SDK, project-scoped commands. Run them **inside** the
project folder, on a machine with the **SDK**.

# Common Mistakes

- **Installing the runtime and trying to build.** You need the **SDK** to build.
- **Running CLI commands outside the project folder.** `cd` into the folder with the `.csproj`.
- **Editing the `.csproj` by hand and breaking the XML.** Prefer `dotnet add package`; keep the XML valid.
- **Expecting `using` statements everywhere.** With `ImplicitUsings` enabled, common namespaces are
  already imported — you only add `using` for the rest.

# Best Practices

- Verify your install with `dotnet --info` before troubleshooting anything else.
- Use `dotnet new list` to discover templates (console, web, classlib, xunit, and more).
- Keep projects in their own folders; group related projects with a solution (`.sln`) as they grow.
- Commit the `.csproj` to source control; let `dotnet restore` (run automatically by build/run) fetch packages.

# Summary

- Install the **SDK** (it includes the runtime); verify with `dotnet --version` / `--info`.
- The **`dotnet` CLI** creates (`new`), runs (`run`), builds (`build`), and more.
- An **SDK-style `.csproj`** sets `TargetFramework` (`net10.0` ⇒ C# 14), `ImplicitUsings`, and `Nullable`.
- **Top-level statements** let `Program.cs` skip the explicit `Main`.
- Add libraries with **`dotnet add package`** (NuGet); .NET 10 can even run a single `.cs` file.

# Flash Cards

Q: What's the difference between the .NET SDK and the .NET runtime?
A: The SDK builds and runs apps (compiler, CLI, templates); the runtime only runs finished apps. Developers install the SDK, which includes the runtime.

Q: Which command creates a new console project, and which builds and runs it?
A: `dotnet new console -o Name` creates it; `dotnet run` (inside the project folder) builds and runs it.

Q: In an SDK-style .csproj, what does `<TargetFramework>net10.0</TargetFramework>` do?
A: It targets .NET 10, which also makes C# 14 the default language version.

Q: What are top-level statements?
A: A C# 9+ feature that lets you write program statements directly in a file; the compiler generates the Main method and entry class for you.

Q: What does enabling ImplicitUsings do?
A: It automatically imports common namespaces (like System), so you don't write those `using` directives yourself.

Q: How do you add a third-party library to a project?
A: Run `dotnet add package <name>`, which adds a `<PackageReference>` to the .csproj and downloads the NuGet package.

# Exercises

### Easy
Install the SDK if you haven't, then run `dotnet --info`. Note the SDK version and at least one
installed runtime.

### Medium
Create a console app that asks for the user's name and favorite number, then prints a sentence using
both with string interpolation (`$"..."`). Run it with `dotnet run`.

### Challenging
Add the `Humanizer` NuGet package to your project and use it to print a friendly version of a
`TimeSpan` and a number (e.g. `3.ToWords()`). Then open the `.csproj` and identify the
`<PackageReference>` the CLI added.

# Further Reading

- .NET — *Create a .NET console application* (tutorial): <https://learn.microsoft.com/dotnet/core/tutorials/with-visual-studio-code>
- .NET — *.NET CLI overview*: <https://learn.microsoft.com/dotnet/core/tools/>
- .NET — *`dotnet new`* and project templates: <https://learn.microsoft.com/dotnet/core/tools/dotnet-new>
- .NET — *Top-level statements*: <https://learn.microsoft.com/dotnet/csharp/fundamentals/program-structure/top-level-statements>
- .NET — *Project SDK / .csproj overview*: <https://learn.microsoft.com/dotnet/core/project-sdk/overview>
