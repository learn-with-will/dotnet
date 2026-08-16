---
id: lesson-19
slug: files-streams-and-json
title: "Files, Streams, and JSON"
level: advanced
order: 19
duration: 22
tags:
  - files
  - streams
  - json
  - serialization
  - system-text-json
summary: "Reading and writing data: the File and Directory helpers, building paths portably with Path.Combine, streams for large data, async file I/O, and serializing objects to and from JSON with System.Text.Json."
---

# Learning Objectives

By the end of this lesson you will be able to:

- Read and write text files with the **`File`** helpers and build paths with **`Path.Combine`**.
- Understand what **streams** are and when to use them.
- Use **async** file I/O.
- Serialize objects to **JSON** and back with **`System.Text.Json`**.

# Why It Matters

Programs need to persist and exchange data: config files, logs, exports, and API payloads. .NET's file
and stream APIs cover reading and writing, and **JSON** is the lingua franca for data interchange —
`System.Text.Json` is the built-in, fast serializer you'll use constantly with web APIs and files.

# Concept Explanation

### Files and directories

The **`System.IO.File`** class has simple, one-call helpers:

```csharp
File.WriteAllText("greeting.txt", "Hello!");
string text = File.ReadAllText("greeting.txt");

File.WriteAllLines("names.txt", ["Ada", "Alan"]);
string[] lines = File.ReadAllLines("names.txt");

bool exists = File.Exists("greeting.txt");
```

**`Directory`** manages folders (`CreateDirectory`, `Exists`, `GetFiles`). Build paths with
**`Path.Combine`** so they work on any OS (it uses the right separator):

```csharp
string path = Path.Combine("data", "reports", "august.txt");
```

### Streams

A **stream** is an abstraction over a sequence of bytes you read or write **incrementally** — from a
file, network, or memory. Use streams when data is **large** or arrives over time, so you don't load it
all into memory at once. `StreamReader`/`StreamWriter` wrap a stream for text:

```csharp
using var writer = new StreamWriter("log.txt", append: true);
writer.WriteLine($"{DateTime.Now:u}  started");
```

For small files, the `File.ReadAllText`/`WriteAllText` helpers (which use streams internally) are simpler.

### Async file I/O

File access is I/O-bound, so prefer the async variants in async code (Lesson 18):

```csharp
await File.WriteAllTextAsync("out.txt", "data");
string content = await File.ReadAllTextAsync("out.txt");
```

### JSON with System.Text.Json

**`System.Text.Json`** (namespace `System.Text.Json`) serializes objects to JSON and parses them back.
Records and classes with public properties map cleanly:

```csharp
using System.Text.Json;

public record Todo(int Id, string Title, bool Done);

var todo = new Todo(1, "Learn .NET", false);

string json = JsonSerializer.Serialize(todo);
// {"Id":1,"Title":"Learn .NET","Done":false}

Todo? back = JsonSerializer.Deserialize<Todo>(json);
Console.WriteLine(back?.Title);   // Learn .NET
```

Common options via `JsonSerializerOptions`:

```csharp
var options = new JsonSerializerOptions { WriteIndented = true };
string pretty = JsonSerializer.Serialize(todo, options);
```

### Putting it together

Save and load a list as a JSON file:

```csharp
var todos = new List<Todo> { new(1, "A", false), new(2, "B", true) };

await File.WriteAllTextAsync("todos.json", JsonSerializer.Serialize(todos));

string loaded = await File.ReadAllTextAsync("todos.json");
List<Todo>? restored = JsonSerializer.Deserialize<List<Todo>>(loaded);
```

# Key Terminology

- **`File` / `Directory`** — helper classes for file and folder operations.
- **`Path.Combine`** — builds file paths with the correct OS separator.
- **Stream** — an abstraction for reading/writing a sequence of bytes incrementally.
- **`StreamReader` / `StreamWriter`** — read/write text over a stream.
- **Serialization** — converting an object to a format (JSON) for storage/transfer; **deserialization** is the reverse.
- **`System.Text.Json` / `JsonSerializer`** — the built-in JSON serializer.
- **`JsonSerializerOptions`** — configures serialization (indentation, naming, etc.).

# Options and Trade-offs

| Decision | Option A | Option B | How to choose |
| -------- | -------- | -------- | ------------- |
| Read a file | `File.ReadAllText` | stream (`StreamReader`) | Whole-file helper for small files; stream for large files or incremental processing. |
| JSON library | **`System.Text.Json`** | Newtonsoft.Json | Prefer built-in `System.Text.Json` (fast, no dependency); Newtonsoft for niche features or legacy code. |
| Sync vs async I/O | `…Async` | sync | Use async I/O in apps/servers to stay responsive; sync is fine in small tools/scripts. |
| Build a path | `Path.Combine` | manual `"a/b"` | Always `Path.Combine` for portability across Windows/Linux/macOS. |

# Worked Example

A tiny "notes" store that round-trips through a JSON file:

```csharp
using System.Text.Json;

public record Note(int Id, string Text, DateTime Created);

string file = Path.Combine(AppContext.BaseDirectory, "notes.json");
var options = new JsonSerializerOptions { WriteIndented = true };

// Load existing notes (or start empty if the file is missing):
List<Note> notes = File.Exists(file)
    ? JsonSerializer.Deserialize<List<Note>>(await File.ReadAllTextAsync(file)) ?? []
    : [];

// Add one and save:
notes.Add(new Note(notes.Count + 1, "Ship the .NET course", DateTime.Now));
await File.WriteAllTextAsync(file, JsonSerializer.Serialize(notes, options));

Console.WriteLine($"Saved {notes.Count} notes to {file}");
```

`Path.Combine` builds a portable path, `File.Exists` handles the first run, and `System.Text.Json`
serializes the list — a complete save/load cycle in a handful of lines.

# Real World Analogy

**Serialization** is **flat-packing furniture**: `Serialize` disassembles your object into a flat, shippable
form (JSON text) that travels over a wire or sits in a file; `Deserialize` reassembles it into a usable
object at the other end. A **stream** is a **conveyor belt** — you move items along a piece at a time
instead of hauling the whole warehouse at once.

# Examples

## Example 1 — Basic: save and load text

`File.WriteAllText`/`ReadAllText` persist and retrieve a small file in one line each — perfect for config
or simple output.

**Why this works:** the helpers wrap stream open/read/close/dispose for you.

## Example 2 — Real-world: API payloads

A web client serializes a request object to JSON, sends it, and deserializes the response back into a
typed object — all with `System.Text.Json`.

**Why this works:** JSON is the standard interchange format, and the serializer maps it to/from your types.

## Example 3 — Pitfall: hardcoded path separators

Writing `"data\\reports\\x.txt"` breaks on Linux/macOS (which use `/`).

**Why this bites:** separators differ by OS. `Path.Combine("data", "reports", "x.txt")` picks the right
one automatically.

# Common Mistakes

- **Hardcoding `\` or `/` in paths.** Use `Path.Combine` for portability.
- **Loading huge files with `ReadAllText`.** Stream large data instead of loading it all into memory.
- **Not disposing streams.** Use `using` so files are closed even on error (Lesson 16).
- **Assuming JSON always deserializes non-null.** `Deserialize<T>` can return `null`; handle it (`?? []`).
- **Reaching for Newtonsoft by habit.** `System.Text.Json` is built in and fast; prefer it.

# Best Practices

- Prefer **`System.Text.Json`** for JSON; configure with `JsonSerializerOptions` as needed.
- Use **async** file APIs in apps/servers; **`Path.Combine`** for all paths.
- **Stream** large or continuous data; use whole-file helpers for small files.
- Wrap streams in **`using`**; handle missing files and possible `null` from deserialization.

# Summary

- **`File`**/**`Directory`** helpers read and write files; **`Path.Combine`** builds portable paths.
- **Streams** process bytes incrementally — use them for large or continuous data.
- Prefer **async** file I/O in responsive apps.
- **`System.Text.Json`** serializes objects to JSON and back; records/classes map cleanly.
- Dispose streams, avoid hardcoded separators, and handle missing files and `null` results.

# Flash Cards

Q: What does Path.Combine give you over concatenating strings with slashes?
A: It joins path segments using the correct separator for the current OS, so paths work on Windows, Linux, and macOS.

Q: What is a stream, and when should you use one instead of File.ReadAllText?
A: A stream reads/writes bytes incrementally. Use it for large files or continuous data so you don't load everything into memory at once.

Q: Which JSON serializer is built into modern .NET, and what are its main methods?
A: System.Text.Json, via JsonSerializer.Serialize(obj) and JsonSerializer.Deserialize<T>(json).

Q: How do you serialize an object to indented (pretty) JSON?
A: Pass a JsonSerializerOptions with WriteIndented = true to JsonSerializer.Serialize.

Q: Why prefer the async file APIs (e.g., ReadAllTextAsync) in an app or server?
A: File access is I/O-bound; async avoids blocking a thread while waiting on disk, keeping the app responsive and scalable.

Q: What should you check after JsonSerializer.Deserialize<T>(...)?
A: That the result isn't null — deserialization can return null (e.g., for the literal "null" or empty input); handle it (e.g., ?? new()).

# Exercises

### Easy
Write a program that writes three lines to `notes.txt` with `File.WriteAllLines`, then reads them back
with `File.ReadAllLines` and prints them numbered.

### Medium
Define `record Contact(string Name, string Email)`. Serialize a `List<Contact>` to indented JSON, write
it to a file with `Path.Combine`, then read and deserialize it and print each contact.

### Challenging
Build a mini key-value store backed by a JSON file: on start, load a `Dictionary<string,string>` (or
empty if missing); let the user add a pair; save it back with async I/O. Handle the missing-file and
null-deserialization cases. Explain why `Path.Combine` and `using`/async matter here.

# Further Reading

- .NET — *File and stream I/O*: <https://learn.microsoft.com/dotnet/standard/io/>
- .NET — *How to read and write to a text file*: <https://learn.microsoft.com/dotnet/standard/io/how-to-read-text-from-a-file>
- .NET — *JSON serialization (System.Text.Json)*: <https://learn.microsoft.com/dotnet/standard/serialization/system-text-json/overview>
- .NET — *How to serialize and deserialize JSON*: <https://learn.microsoft.com/dotnet/standard/serialization/system-text-json/how-to>
- .NET — *`Path` class*: <https://learn.microsoft.com/dotnet/api/system.io.path>
