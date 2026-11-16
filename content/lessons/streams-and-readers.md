---
slug: streams-and-readers
title: "Streams and Text Readers"
topic: files-and-di
kind: api
summary: "Process large payloads chunk by chunk using FileStream, StreamReader, and memory-buffered byte streams."
tags:
  - streams
  - filestream
  - streamreader
  - buffers
related:
  - file-and-directory-apis
  - json-serialization-system-text-json
  - idisposable-and-using-statements
---

> **In one line:** Streams represent sequential byte pipelines, processing large payloads in chunks without loading all data into memory.

## The idea

When processing multi-gigabyte log archives, video files, or real-time network sockets, loading the entire payload into a single string or byte array is impossible.

A **Stream** in .NET represents an abstraction of a sequential sequence of bytes. Instead of loading everything into memory, streams read and write data **chunk by chunk** through small internal memory buffers (typically 4 KB or 8 KB).

The `System.IO` stream hierarchy includes:
- **`FileStream`**: Low-level stream for reading and writing raw bytes to files on disk.
- **`MemoryStream`**: An in-memory byte buffer treated as a stream.
- **`StreamReader` / `StreamWriter`**: Text adapters that translate raw stream bytes to/from human-readable characters and lines using encodings like UTF-8.

| Class | Level | Reads/Writes | Best For |
|---|---|---|---|
| `FileStream` | Binary | Raw byte buffers (`byte[]`, `Span<byte>`) | Low-level binary files, images |
| `StreamReader` | Text Adapter | Characters, lines, text strings | Reading text logs line-by-line |
| `StreamWriter` | Text Adapter | Formatted text characters | Writing lines to a stream |

> **Tip:** Always wrap streams and readers in `using` declarations to ensure underlying operating system file handles are released immediately upon completion.

## See it

Process a large text file line-by-line using `StreamReader`:

```csharp
using System.IO;
using System.Threading.Tasks;

string logFile = "access.log";
await File.WriteAllLinesAsync(logFile, ["GET /index 200", "POST /login 401", "GET /api 200"]);

// Read stream line-by-line without loading entire file into memory:
using var stream = new FileStream(logFile, FileMode.Open, FileAccess.Read);
using var reader = new StreamReader(stream);

int count = 0;
while (await reader.ReadLineAsync() is { } line)
{
    if (line.Contains("200"))
    {
        count++;
        Console.WriteLine($"OK: {line}");
    }
}
Console.WriteLine($"Total 200 responses: {count}");
```

The loop reads lines sequentially, keeping memory consumption near zero.

## Go deeper

Streams support **chaining and composition**. You can wrap a `FileStream` inside a `GZipStream` (for automatic on-the-fly compression), and then wrap that inside a `StreamWriter`. Writing text into the `StreamWriter` flows through the `GZipStream` and writes compressed binary bytes directly to disk with zero intermediate temporary files!

## Watch out

- Remember that disposing a StreamReader automatically disposes the underlying FileStream it wraps.
- Always call Flush() or dispose StreamWriter when finished; text remains buffered in RAM until flushed.

## Remember

- Streams process sequential bytes in small buffers without loading entire files into RAM.
- Use StreamReader and StreamWriter as high-level text adapters over raw byte streams.
- Streams can be composed (e.g. compressing or encrypting) by wrapping one stream in another.
