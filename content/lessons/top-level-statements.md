---
slug: top-level-statements
title: "Top-Level Statements in Program.cs"
topic: runtime-and-cli
kind: technique
summary: "Top-level statements eliminate boilerplate class and Main declarations for clear and concise application entry."
tags:
  - top-level-statements
  - program-cs
  - entrypoint
  - syntax
related:
  - anatomy-of-a-project-file
  - dotnet-sdk-and-cli
  - nuget-package-management
---

> **In one line:** Top-level statements allow entry-point code to be written directly in Program.cs without class or Main wrappers.

## The idea

Historically, every C# programâ€”even one that printed a single line of textâ€”required extensive ceremony: a namespace declaration, a class definition, and a `public static void Main(string[] args)` method signature. This boilerplate overwhelmed beginners and cluttered small scripts.

Introduced in modern C#, **top-level statements** let you write executable statements directly at the file level in your entry file (`Program.cs`). The compiler automatically synthesizes the backing class and `Main` method behind the scenes.

| Style | Lines of Code | Ceremony |
|---|---|---|
| **Traditional Main** | ~10 lines | Namespace, `Program` class, `static void Main(string[] args)` |
| **Top-Level Statements** | 1 line | Code written directly at root level |

> **Tip:** You still have access to command-line arguments via the implicit `args` variable, and you can return exit codes using the `return` statement.

## See it

Compare traditional C# with modern top-level statements:

```csharp
// Before: Traditional C# entrypoint
namespace MyApp;

internal class Program
{
    private static void Main(string[] args)
    {
        Console.WriteLine("Hello, World!");
    }
}
```

With modern C# top-level statements:

```csharp
// After: Modern C# Program.cs
Console.WriteLine("Hello, World!");
```

Both compile to the exact same IL and execute identically under the runtime.

## Go deeper

Only **one** file in your entire project may contain top-level statements (by convention, `Program.cs`). You can declare methods, records, and classes inside `Program.cs`, provided any top-level execution statements appear *before* your type declarations. Furthermore, you can use `await` directly at the top level without declaring an `async` method.

Understanding the interplay between the .NET compilation pipeline and host runtime mechanics empowers developers to diagnose deployment anomalies early. When assemblies are loaded into memory, the CLR verifies Intermediate Language byte sequences against type metadata before emitting optimized native machine code. This architecture decouples software authoring from physical CPU target specifications, guaranteeing reproducible execution across local workstations, cloud container hosts, and diverse continuous integration environments.

## Watch out

- Only one file in an executable project may use top-level statements; multiple files with top-level code cause compiler error CS8802.
- Type declarations must appear at the end of Program.cs, after all executable top-level statements.

## Remember

- Top-level statements eliminate boilerplate class and Main wrappers in Program.cs.
- The compiler synthesizes the standard entrypoint method in the generated assembly.
- Command-line parameters remain accessible via the implicit args variable.
