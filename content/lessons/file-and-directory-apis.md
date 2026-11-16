---
slug: file-and-directory-apis
title: "File, Directory, and Path Operations"
topic: files-and-di
kind: api
summary: "Read, write, and manipulate disk files and directory structures safely using System.IO utility classes."
tags:
  - files
  - system-io
  - path
  - directories
related:
  - streams-and-readers
  - json-serialization-system-text-json
  - json-attributes-and-source-generation
---

> **In one line:** Manipulate filesystem files, directories, and cross-platform paths using the static System.IO utility classes.

## The idea

Interacting with the local filesystem is a standard requirement for loading configurations, writing audit logs, and processing batch uploads. The `System.IO` namespace provides three primary static utility classes:

- **`System.IO.Path`**: Handles file paths cross-platform. Always use **`Path.Combine()`** rather than string concatenation, as Linux uses forward slashes (`/`) while Windows uses backslashes (`\`).
- **`System.IO.File`**: High-level static convenience methods for reading, writing, and checking existence of entire files in a single call.
- **`System.IO.Directory`**: Static methods for creating, deleting, and enumerating filesystem folders.

| Class | Essential Methods | Purpose |
|---|---|---|
| `Path` | `Combine`, `GetExtension`, `GetFileName` | Cross-platform path string manipulation |
| `File` | `Exists`, `ReadAllTextAsync`, `WriteAllTextAsync` | High-level file read/write operations |
| `Directory` | `Exists`, `CreateDirectory`, `GetFiles` | Directory creation and folder discovery |

> **Watch out:** Never hardcode path separators like `"data\\logs\\app.log"`. This fails immediately on Linux and macOS containers. Always write `Path.Combine("data", "logs", "app.log")`.

## See it

Perform cross-platform file and directory operations:

```csharp
using System.IO;
using System.Threading.Tasks;

// Build cross-platform path safe for Linux, macOS, and Windows
string logDir = Path.Combine(Directory.GetCurrentDirectory(), "logs");
string filePath = Path.Combine(logDir, "daily.txt");

// Ensure directory exists
if (!Directory.Exists(logDir))
{
    Directory.CreateDirectory(logDir);
}

// Write and read file asynchronously
await File.WriteAllTextAsync(filePath, "System operational at " + DateTime.UtcNow);
string content = await File.ReadAllTextAsync(filePath);

Console.WriteLine($"Path: {filePath}");
Console.WriteLine($"Read: {content}");
```

The `Path` and `File` APIs adapt automatically to the host operating system.

## Go deeper

`File.ReadAllTextAsync` and `File.WriteAllLinesAsync` are convenience methods: they open the file, read/write everything in one shot, and immediately close and dispose the underlying handle. For small-to-medium files (under a few megabytes), they are the cleanest, safest choice. For large files (hundreds of megabytes), reading the entire file into a single string can cause OutOfMemory crashes; use **streams** instead.

Building cloud-native microservices requires robust filesystem interactions, efficient JSON serialization, and modular dependency injection. By binding hierarchical configuration settings to strongly-typed options and managing service lifespans through dedicated DI containers, applications remain easily configurable across heterogeneous hosting environments.

## Watch out

- Never concatenate path strings with manual slashes; always use Path.Combine for cross-platform reliability.
- File.ReadAllText loads the entire file into RAM at once; avoid using it on large multi-megabyte files.

## Remember

- Path.Combine constructs cross-platform filesystem paths correctly on Linux and Windows.
- File provides high-level static methods for reading and writing files in a single call.
- Always use asynchronous methods (ReadAllTextAsync, WriteAllTextAsync) for I/O.
