---
slug: string-interpolation-and-literals
title: "String Interpolation and Raw Literals"
topic: methods-and-strings
kind: technique
summary: "Format text cleanly with string interpolation, verbatim strings, and multiline raw string literals."
tags:
  - strings
  - interpolation
  - raw-strings
  - formatting
related:
  - string-immutability
  - string-comparison-and-searching
  - stringbuilder-for-loops
---

> **In one line:** Assemble dynamic strings using interpolated strings ($), verbatim strings (@), and multiline raw string literals (""").

## The idea

Formatting text in older languages required complex concatenation or numeric position placeholders like `string.Format("Hello {0}", name)`. Modern C# provides three powerful string syntax capabilities:

1. **Interpolated Strings (`$`)**: Place expressions directly inside curly braces `{expression}` within the string.
2. **Verbatim Strings (`@`)**: Ignores backslash escape sequences (making it ideal for Windows file paths and regex) and allows multiline strings.
3. **Raw String Literals (`"""`)**: Introduced in C# 11, raw string literals start and end with three or more double quotes. They allow any characterâ€”including quotes and backslashesâ€”without escape sequences, and automatically strip indentation.

| Syntax | Example | Primary Use Case |
|---|---|---|
| **Standard** | `"Line 1\nLine 2"` | Simple short strings with escape characters |
| **Interpolated** | `$"User: {name}, Age: {age}"` | Dynamic formatting with embedded expressions |
| **Verbatim** | `@"C:\Windows\System32"` | Windows file paths, regex patterns without escaping |
| **Raw Literal** | `"""{"status": "ok"}"""` | Embedded JSON, SQL queries, HTML, XML |

> **Tip:** You can format values directly inside interpolation holes: `$"{price:C}"` formats currency, while `$"{now:yyyy-MM-dd}"` formats dates.

## See it

Compare formatting JSON using traditional escaping versus modern raw string literals:

```csharp
string service = "PaymentService";
int port = 5001;

// Modern raw string literal with interpolation: zero escaping required!
string payload = $$"""
{
  "service": "{{service}}",
  "port": {{port}},
  "path": "C:Logsservice.log"
}
""";

Console.WriteLine(payload);
```

Notice that using `$$` allows single curly braces `{ }` to appear as raw JSON without escaping, while double braces `{{ }}` delineate interpolated C# expressions.

## Go deeper

Interpolated strings in modern C# do not simply call `string.Format`. The compiler uses **interpolated string handlers** (`DefaultInterpolatedStringHandler`). The handler allocates a stack-based buffer and formats arguments directly into it, completely eliminating intermediate string allocations for high-performance formatting.

Efficient method invocation and text management are central to developing high-performance .NET applications. Memory management in text processing requires constant attention to allocation patterns and character encodings. By combining immutable strings for thread-safe read operations with specialized allocation-free buffers for high-frequency modifications, developers prevent garbage collection pressure while maintaining expressive and readable codebase structures.

## Watch out

- In raw string literals ("""), the closing quotes determine the baseline indentation for the entire multiline block.
- Remember to use double $$ for raw string literals when formatting JSON so single curly braces are not parsed as C# code.

## Remember

- String interpolation ($) formats embedded C# expressions directly inside string text.
- Verbatim strings (@) disable escape processing, ideal for Windows file paths.
- Raw string literals (""") permit unescaped quotes, backslashes, and multiline text blocks.
