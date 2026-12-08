---
slug: system-text-json
title: "JSON serialization with System.Text.Json"
topic: files-json-and-dates
kind: task
summary: "Serialize and deserialize C# records with System.Text.Json, customize property names, and generate AOT-ready serializers with JsonSerializerContext."
goal: "Serialize C# records to JSON and back using System.Text.Json attributes and compile-time JsonSerializerContext source generation."
requires: [files-and-streams]
aliases: [json-serialization-system-text-json, json-attributes-and-source-generation]
api: ["JsonSerializer", "JsonSerializerContext", "[JsonPropertyName]"]
tags: [json, serialization, source-generation, aot]
related: [files-and-streams, publishing-and-aot]
---
## Why you need it

> **Key idea:** **`System.Text.Json`** turns C# records into JSON and back—and **source generation** compiles the serializer at build time so it works in Native AOT and file-based `.NET 10` apps too.

Corner Café exchanges JSON payloads with mobile ordering apps and saves daily menus to `menu.json`. You want camelCase JSON properties (`price`), custom keys (`drink_name`), hidden internal fields, and zero reflection surprises.

## Source generation and attributes

> **Serialization:** converting in-memory objects into a text or byte format (such as JSON) for storage or network transfer, and **deserialization** reverses it back into typed objects.

In standard `.csproj` apps, `JsonSerializer.Serialize(drink, JsonSerializerOptions.Web)` uses runtime reflection with camelCase web defaults. However, **.NET 10 file-based apps** and **Native AOT** disable reflection-based JSON serialization by default!

Define a `partial class CafeJsonContext : JsonSerializerContext` marked with `[JsonSerializable(typeof(CafeDrink))]`. The compiler generates fast, trim-safe serialization code at build time with zero reflection:

```csharp
// JsonDemo.cs
using System.Text.Json;
using System.Text.Json.Serialization;

var drink = new CafeDrink("Oat Latte", 4.75m, "InternalCost-1.20");
string json = JsonSerializer.Serialize(drink, CafeJsonContext.Default.CafeDrink);
Console.WriteLine(json);

var back = JsonSerializer.Deserialize(json, CafeJsonContext.Default.CafeDrink);
Console.WriteLine($"Deserialized: {back?.Name} ${back?.Price:F2}");

record CafeDrink(
    [property: JsonPropertyName("drink_name")] string Name,
    decimal Price,
    [property: JsonIgnore] string InternalNote);

[JsonSourceGenerationOptions(WriteIndented = true, PropertyNamingPolicy = JsonKnownNamingPolicy.CamelCase)]
[JsonSerializable(typeof(CafeDrink))]
partial class CafeJsonContext : JsonSerializerContext;
```

**Result:**

```text
{
  "drink_name": "Oat Latte",
  "price": 4.75
}
Deserialized: Oat Latte $4.75
```

Notice `[property: JsonPropertyName("drink_name")]` and `[property: JsonIgnore]` target the generated record properties rather than constructor parameters.

> **You might think:** Calling `JsonSerializer.Serialize(drink)` without options always uses camelCase like JavaScript APIs.
>
> **Actually:** Default `System.Text.Json` preserves PascalCase (`"Price"`). Enable `PropertyNamingPolicy = JsonKnownNamingPolicy.CamelCase` or `JsonSerializerOptions.Web` for camelCase APIs.

## Try it

**Step 1.** Save `JsonDemo.cs` above and run `dotnet run JsonDemo.cs`.

**Step 2.** Add `[JsonSerializable(typeof(List<CafeDrink>))]` on `CafeJsonContext` and serialize a two-drink list with `CafeJsonContext.Default.ListCafeDrink`.

## Common mistakes

- **Using reflection `JsonSerializer.Serialize(obj)` in an AOT or `.NET 10` file-based app.** That throws `InvalidOperationException: Reflection-based serialization has been disabled for this application.` Pass a generated `JsonSerializerContext` type info instead.
- **Putting `[JsonPropertyName]` on a positional record without `property:`.** Without `[property: JsonPropertyName(...)]`, the attribute attaches to the constructor parameter and may not apply to serialization.
- **Ignoring malformed JSON.** Invalid JSON input throws `JsonException`; catch `JsonException` when reading external JSON files or webhooks.

## Recap

- `System.Text.Json` is .NET's built-in, high-performance JSON serializer.
- Use `[property: JsonPropertyName("...")]` and `[property: JsonIgnore]` on positional records to shape JSON output.
- Configure `JsonKnownNamingPolicy.CamelCase` (or `JsonSerializerOptions.Web` in non-AOT apps) when talking to web clients.
- Use `[JsonSerializable]` on a `partial class : JsonSerializerContext` for fast, Native-AOT-compatible compile-time serialization.

**You now know how to serialize JSON cleanly in .NET.** Next, lesson 13.3 handles calendar dates, opening hours, time zones, and testable clocks with `TimeProvider`.
