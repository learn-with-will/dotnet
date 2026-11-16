---
slug: json-attributes-and-source-generation
title: "JSON Attributes and Source Generators"
topic: files-and-di
kind: technique
summary: "Customize property names and formatting with attributes, and eliminate reflection with compile-time source generation."
tags:
  - json
  - attributes
  - source-generators
  - reflection
related:
  - json-serialization-system-text-json
  - file-and-directory-apis
  - streams-and-readers
---

> **In one line:** Customize JSON mappings using attributes, and eliminate reflection using compile-time JSON source generators.

## The idea

C# property names use PascalCase (e.g. `FirstName`), whereas web JSON standards almost universally use camelCase (`firstName`) or snake_case (`first_name`). Furthermore, certain sensitive properties (passwords, internal IDs) should never be exposed in JSON output.

`System.Text.Json.Serialization` provides declarative attributes to customize JSON mapping:
- **`[JsonPropertyName("custom_name")]`**: Maps a property to a specific JSON key name.
- **`[JsonIgnore]`**: Completely excludes a property from serialization and deserialization.
- **`[JsonRequired]`**: Enforces that the JSON payload must contain this key during deserialization.

For Native AOT and ultra-high-throughput environments, modern .NET supports **JSON Source Generation**. Instead of using slow runtime reflection to inspect class properties, a compile-time source generator writes optimized C# serialization code during build!

| Technique | How It Works | Performance & AOT Compatibility |
|---|---|---|
| **Reflection Serializer** | Inspects properties at run time | Slower cold-start; incompatible with Native AOT |
| **JSON Source Generator** | Emits custom serializer at build time | Zero reflection; instant startup; Native AOT compatible |

> **Tip:** Adding the attribute `[JsonSourceGenerationOptions(PropertyNamingPolicy = JsonKnownNamingPolicy.CamelCase)]` on your `JsonSerializerContext` automatically maps all properties to camelCase without renaming individual fields.

## See it

Use attributes and a compile-time JSON source generation context:

```csharp
using System.Text.Json;
using System.Text.Json.Serialization;

public class Employee
{
    [JsonPropertyName("emp_id")]
    public int Id { get; init; }

    public string Name { get; init; } = "";

    // Never serialize the password hash into JSON!
    [JsonIgnore]
    public string PasswordHash { get; set; } = "";
}

// Declare compile-time JSON context for Native AOT and zero reflection
[JsonSerializable(typeof(Employee))]
internal partial class AppJsonContext : JsonSerializerContext;

var emp = new Employee { Id = 42, Name = "Alice", PasswordHash = "secret_hash" };
string json = JsonSerializer.Serialize(emp, AppJsonContext.Default.Employee);

Console.WriteLine(json); // Outputs: {"emp_id":42,"Name":"Alice"}
```

Notice `PasswordHash` is omitted and `Id` is mapped to `"emp_id"`.

## Go deeper

JSON Source Generation creates a `TypeInfoResolver` that knows the exact property offsets, types, and setters of your classes at compile time. In cloud microservices and serverless AWS Lambda / Azure Functions, source generation cuts cold-start initialization latency by up to 80% while reducing memory usage.

## Watch out

- Classes using JSON Source Generators must be marked partial so the generator can augment them.
- Remember that [JsonIgnore] suppresses both serialization and deserialization.

## Remember

- [JsonPropertyName] maps C# properties to custom external JSON key names.
- [JsonIgnore] prevents sensitive fields from appearing in JSON output.
- JSON Source Generators eliminate reflection for instant startup and Native AOT support.
