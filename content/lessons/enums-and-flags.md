---
slug: enums-and-flags
title: "Enums and Bitwise Flags"
topic: structs-records-patterns
kind: concept
summary: "Define named integer constants with enums, and combine multiple binary options using the [Flags] attribute."
tags:
  - enums
  - flags
  - bitwise
  - constants
related:
  - type-and-declaration-patterns
  - property-and-relational-patterns
  - switch-expressions-and-when-guards
---

> **In one line:** Enums provide named integer constants, and [Flags] enums enable bitwise multi-choice combinations.

## The idea

An **`enum`** (enumeration) is a value type that defines a fixed set of named numeric constants. Enums replace error-prone "magic strings" and raw integers with descriptive, type-safe choices.

By default, an enum is backed by an `int`, beginning at index `0` and incrementing by `1`.

When an enum represents a combination of options (like file permissions: Read, Write, Execute), apply the **`[Flags]`** attribute and assign values as powers of two (`1, 2, 4, 8, ...`). This enables combining values with bitwise OR (`|`) and checking flags with `HasFlag()`.

| Enum Type | Purpose | Values | Operations |
|---|---|---|---|
| **Standard Enum** | Mutually exclusive single choice | `0, 1, 2, 3` | Direct comparison (`==`) |
| **[Flags] Enum** | Multi-choice bitwise combination | `1, 2, 4, 8 (1 << n)` | Bitwise OR (`|`), `HasFlag()` |

> **Watch out:** The default value of any enum is `0` (the default for the underlying `int`). Always ensure `0` represents a sensible default state like `None` or `Unknown`.

## See it

Work with a bitwise `[Flags]` permission enum:

```csharp
using System;

[Flags]
public enum FileAccessPermissions
{
    None = 0,
    Read = 1 << 0,     // 1
    Write = 1 << 1,    // 2
    Execute = 1 << 2,  // 4
    All = Read | Write | Execute // 7
}

// Combine permissions with bitwise OR (|)
var userPerms = FileAccessPermissions.Read | FileAccessPermissions.Write;

// Check permissions with HasFlag
bool canWrite = userPerms.HasFlag(FileAccessPermissions.Write);
bool canExecute = userPerms.HasFlag(FileAccessPermissions.Execute);

Console.WriteLine($"Permissions: {userPerms}"); // Outputs: "Read, Write"
Console.WriteLine($"Can Write: {canWrite}, Can Execute: {canExecute}");
```

The `[Flags]` attribute causes `ToString()` to format the output as a clean comma-separated list of flags.

## Go deeper

C# allows you to cast any integer to an enum type even if the integer does not correspond to any defined enum constant (e.g. `(FileAccessPermissions)999`). The cast succeeds without error! To verify whether an integer or string is a valid defined member of an enum, use `Enum.IsDefined(typeof(MyEnum), value)`.

## Watch out

- The default value of any enum variable is 0; ensure 0 maps to a safe default like None.
- Casting an invalid number to an enum does not throw; validate external numbers with Enum.IsDefined.

## Remember

- Enums define type-safe named numeric constants.
- Use the [Flags] attribute and powers of two (1, 2, 4, 8) for combinable options.
- Check bitwise options cleanly using the HasFlag() method.
