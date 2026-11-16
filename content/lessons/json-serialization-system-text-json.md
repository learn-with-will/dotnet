---
slug: json-serialization-system-text-json
title: "JSON Serialization with System.Text.Json"
topic: files-and-di
kind: api
summary: "Serialize objects to JSON and parse JSON payloads into strongly-typed C# objects with high performance."
tags:
  - json
  - serialization
  - deserialization
  - system-text-json
related:
  - file-and-directory-apis
  - streams-and-readers
  - json-attributes-and-source-generation
---

> **In one line:** System.Text.Json provides high-performance, low-allocation JSON serialization and deserialization built directly into .NET.

## The idea

JSON is the universal data format for modern web APIs, microservices, and configuration files. In legacy .NET, developers relied on third-party libraries like Newtonsoft.Json.

Modern .NET includes **`System.Text.Json`**, a high-performance, secure, and low-allocation JSON library built directly into the Base Class Library. It leverages modern runtime features like `Span<T>` and UTF-8 byte processing to parse JSON directly from network streams without allocating intermediate strings.

- **Serialization (`JsonSerializer.Serialize`)**: Converts an in-memory C# object into a JSON string or UTF-8 byte stream.
- **Deserialization (`JsonSerializer.Deserialize<T>`)**: Parses a JSON string or stream into a strongly-typed C# object graph.

| Operation | Method | Input -> Output |
|---|---|---|
| **Serialize** | `JsonSerializer.Serialize(obj)` | Object -> JSON string |
| **Deserialize** | `JsonSerializer.Deserialize<T>(json)` | JSON string -> Strongly-typed `T` |
| **Stream Async** | `JsonSerializer.DeserializeAsync<T>(stream)` | Network/File stream -> `T` |

> **Tip:** By default, `System.Text.Json` uses strict PascalCase property matching. To accept standard camelCase JSON from web clients, configure **`PropertyNameCaseInsensitive = true`** in `JsonSerializerOptions`.

## See it

Serialize and deserialize records with `System.Text.Json`:

```csharp
using System.Text.Json;

public record UserProfile(int Id, string Username, string Email, bool IsActive);

var original = new UserProfile(101, "dev_sarah", "sarah@example.com", true);

// Configure formatting options
var options = new JsonSerializerOptions
{
    WriteIndented = true, // Pretty-print JSON
    PropertyNameCaseInsensitive = true
};

// 1. Serialize object to JSON string
string jsonString = JsonSerializer.Serialize(original, options);
Console.WriteLine(jsonString);

// 2. Deserialize JSON string back to strongly-typed record
UserProfile? restored = JsonSerializer.Deserialize<UserProfile>(jsonString, options);
Console.WriteLine($"Restored username: {restored?.Username}");
```

The deserializer recreates the immutable `UserProfile` record faithfully.

## Go deeper

For maximum throughput in web services, avoid deserializing from large strings. Use `JsonSerializer.DeserializeAsync<T>(stream)` to parse JSON directly from HTTP request streams or disk files. This parses tokens as bytes arrive from the network with minimal memory allocation.

Building cloud-native microservices requires robust filesystem interactions, efficient JSON serialization, and modular dependency injection. By binding hierarchical configuration settings to strongly-typed options and managing service lifespans through dedicated DI containers, applications remain easily configurable across heterogeneous hosting environments.

Building cloud-native microservices requires robust filesystem interactions, efficient JSON serialization, and modular dependency injection. By binding hierarchical configuration settings to strongly-typed options and managing service lifespans through dedicated DI containers, applications remain easily configurable across heterogeneous hosting environments.

## Watch out

- Properties must have public getters to be serialized, and public setters or init accessors to be deserialized.
- By default, System.Text.Json is case-sensitive; set PropertyNameCaseInsensitive = true to match camelCase JSON.

## Remember

- System.Text.Json is the fast, built-in standard JSON engine in .NET.
- JsonSerializer.Serialize turns objects into JSON; Deserialize parses JSON into typed objects.
- Configure JsonSerializerOptions for pretty printing and case-insensitive matching.
