---
slug: files-and-streams
title: "Files, directories and streams"
topic: files-json-and-dates
kind: task
summary: "Build cross-platform paths with Path.Combine, read and write files with File helpers, and stream large files with StreamReader and StreamWriter."
goal: "Manage files and directories cross-platform with Path, File, and Directory, and read or write large text streams with using blocks."
requires: [disposable-and-using]
aliases: [file-and-directory-apis, streams-and-readers]
api: ["Path.Combine", "File", "StreamReader"]
tags: [files, streams, io, paths]
related: [disposable-and-using, system-text-json]
---
## Why you need it

> **Key idea:** Use **`Path.Combine`** so file paths work on Windows, macOS, and Linux, **`File`** for small files, and **streams** for large or growing logs.

Corner Café saves shift logs and daily sales files to disk. Hardcoding backslashes like `"C:\\logs\\shift.txt"` breaks on Linux containers, and calling `File.ReadAllText` on a 2 GB log file loads the entire file into memory at once.

## Cross-platform paths and `File` helpers

> **Stream:** a sequence of bytes flowing from or to a backing store (such as a file, memory buffer, or network socket) without loading everything into memory at once.

| API | Best for | Behavior |
|---|---|---|
| `Path.Combine(a, b)` | Joining directory and file names | Uses `/` on Linux/macOS and `\` on Windows |
| `File.WriteAllLines` / `ReadAllLines` | Small config or menu files | Opens, reads/writes, and closes in one call |
| `StreamWriter` / `StreamReader` | Appending logs or reading line by line | Streams buffered text using minimal memory |

```csharp
// ShiftLog.cs
string folder = Path.Combine(Path.GetTempPath(), "cafe-logs");
Directory.CreateDirectory(folder);
string logPath = Path.Combine(folder, "shift.txt");

File.WriteAllLines(logPath, ["Espresso,3.00", "Oat Latte,4.75"]);

using (var writer = new StreamWriter(logPath, append: true))
{
    writer.WriteLine("Mocha,5.25");
}

using (var reader = new StreamReader(logPath))
{
    while (reader.ReadLine() is { } line) Console.WriteLine(line);
}
Directory.Delete(folder, recursive: true);
```

**Result:**

```text
Espresso,3.00
Oat Latte,4.75
Mocha,5.25
```

> **You might think:** Using `using var reader = new StreamReader(logPath);` right before `Directory.Delete(...)` closes the file first.
>
> **Actually:** `using var` keeps `reader` open until the **end of the enclosing method**! Calling `Directory.Delete` right after the loop throws `IOException: The process cannot access the file 'shift.txt' because it is being used by another process.` Use an explicit `using (...) { ... }` block when you need the file closed before later statements run.

## Try it

**Step 1.** Create `ShiftLog.cs` above and run `dotnet run ShiftLog.cs`.

**Step 2.** Replace `File.WriteAllLines` with `await File.WriteAllLinesAsync` (or check `File.Exists(logPath)` before reading) to verify how `File` handles path existence.

## Common mistakes

- **Concatenating paths with `"\\"` or `"/"` manually.** String concatenation creates broken separators across operating systems. Always call `Path.Combine`.
- **Deleting or overwriting a file while a `StreamReader` or `StreamWriter` is still open.** Wrap streams in `using (...) { ... }` blocks when another step needs the file right away.
- **Loading huge log files with `File.ReadAllText`.** Stream line by line with `StreamReader.ReadLine()` or `File.ReadLines(path)` (which streams lazily!) instead of buffering the entire file.

## Recap

- Build paths with `Path.Combine` and create parent folders safely with `Directory.CreateDirectory`.
- Use `File` helpers (`WriteAllLines`, `ReadLines`) for simple text files, and `StreamReader`/`StreamWriter` for streaming or appending.
- Close streams with explicit `using (...) { ... }` blocks before deleting or reopening the same file in the same method.

**You now know how to work with files and streams safely.** Next, lesson 13.2 serializes and deserializes Corner Café JSON data with `System.Text.Json`.
