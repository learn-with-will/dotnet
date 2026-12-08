# .NET Guided Course — Authoring Contract

Target runtime: **.NET 10 (LTS, shipped 11 November 2025, supported to Nov 2028) & C# 14** (verified on `.NET SDK 10.0.401`).
Running example: **Corner Café** (`decimal` prices, drink orders, stock, daily logs, receipts, suppliers, Web API).
Primary sources: `learn.microsoft.com/dotnet/`, `learn.microsoft.com/aspnet/core/`, `learn.microsoft.com/ef/core/`, `xunit.net`, and `github.com/dotnet/core/`.

## 1. Non-negotiable verification rules
1. **Compile and run every code snippet** on `.NET SDK 10.0.401` (`net10.0`) before writing it into a lesson. Never guess stdout, JSON output, or compiler/runtime diagnostics.
2. **Compile/run every Common Mistake / Fix-it snippet** to copy verbatim compiler error codes (`CSxxxx`) and runtime exception types/messages.
3. **Never pad prose.** Target ~600–1,100 words (3–7 min) for `concept`/`task` lessons and ~800–1,400 words for `build` projects (validator max: 3,000 words / 16 code blocks of ≤ 25 lines; `build`: 3,500 / 20).
4. **Track 1 readability:** average sentence ≤ 18 words, zero sentences > 30 words (`course-shell/scripts/writing-notes.mjs`). Define every new term on first use with `> **Term:** ...` and register it in `content/glossary.json`.
5. **No forward references:** never assume a concept taught in a later lesson.

## 2. Guided lesson structure
Front-matter fields: `slug`, `title` (concise noun, ≤ 60 chars, no backticks), `topic`, `kind` (`concept` | `task` | `build` | `troubleshoot`), `summary` (≤ 160 chars, ends with punctuation), `goal` (≤ 160 chars, capital letter, ends with `.`), `requires` (0–4 earlier slugs), `aliases` (absorbed old bite slugs), `api` (optional, 0–3 items), `tags` (1–6), `related` (0–4).

Section frames:
- `concept`: `## Why you need it` → noun sections → `## Common mistakes` (1–5 bullets) → `## Recap` (3–6 bullets) → closing bridge.
- `task`: `## Why you need it` → noun sections → `## Try it` → `## Common mistakes` → `## Recap` → closing bridge.
- `build`: `## What you'll build` → `## Steps` (≥ 2 numbered steps) → `## Check your work` → `## Solution` → `## Recap`.
- `troubleshoot`: `## What you see` → `## Why it happens` → `## How to fix it` → `## Recap`.

Shell visual features:
- `> **Key idea:** ... **bold** ...` at the top of major sections.
- `> **You might think:** ...` + `> **Actually:** ...` misconception cards.
- File tabs: start C# code blocks with `// Program.cs` (or `<!-- CafeApp.csproj -->` for XML / `# appsettings.json`? No, JSON has no comments so omit file comment on JSON or show terminal/C# tabs cleanly). Adjacent file-named blocks merge into clickable tabs.
- Diagrams: `flow`, `sequence` (with `@steps` + `= caption` where helpful), and `tree` — only when the structure genuinely benefits.

## 3. High-risk .NET 10 / C# 14 facts checklist
- **Modern .NET vs .NET Framework:** Unified open-source cross-platform product since **.NET 5** (2020, formerly .NET Core). Legacy .NET Framework (latest 4.8.1) is Windows-only and in maintenance. There was no ".NET 4" in the modern line.
- **Release cadence & support:** Annual November release. **Even = LTS (3 yr)**, odd = STS (18 mo / ~2 yr). .NET 8 (Nov 2023) and .NET 10 (Nov 2025) are LTS.
- **Compilation model:** C# compiles to **IL (Intermediate Language)** in an **assembly** (`.dll`/`.exe`); the **CLR** (CoreCLR) **JIT**-compiles IL to native code at run time. **Native AOT** compiles ahead of time with no JIT.
- **File-based apps (.NET 10+):** `dotnet run app.cs` runs a single `.cs` file directly without a `.csproj` file, using optional `#:package` / `#:sdk` directives.
- **GC & cleanup:** Garbage collection is non-deterministic for managed memory. Use `IDisposable` + `using` (or `IAsyncDisposable` + `await using`) for deterministic cleanup of unmanaged/external resources.
- **Value vs reference types:** `struct`/`enum` are value types (copy-by-value); `class`/`record` (class)/`interface`/array/`string`/`object` are reference types (copy-the-reference). Never claim "value types always live on the stack" — MS docs explicitly warn that storage location is an implementation detail.
- **`string` is immutable:** Operations return a new string; use `StringBuilder` inside loops and `StringComparison.Ordinal` / `OrdinalIgnoreCase` for non-UI equality.
- **C# version map:**
  - **C# 9 (.NET 5):** `record` (class), top-level statements, `init`, target-typed `new`.
  - **C# 10 (.NET 6):** `record struct`, global usings, file-scoped namespaces, implicit usings.
  - **C# 11 (.NET 7):** raw string literals `"""..."""`, `required` members, list patterns.
  - **C# 12 (.NET 8):** collection expressions `[...]`, primary constructors on classes/structs, default lambda parameters.
  - **C# 13 (.NET 9):** `params` collections (beyond arrays, e.g., `params ReadOnlySpan<T>`), `System.Threading.Lock`, `\e` escape.
  - **C# 14 (.NET 10):** `field` keyword for field-backed properties, `extension(...)` blocks (extension properties & static extension members), `?.=` null-conditional assignment, first-class implicit conversions for `Span<T>` / `ReadOnlySpan<T>`, `nameof(List<>)` unbound generics, modifiers on simple lambda parameters.
- **NRTs:** `<Nullable>enable</Nullable>` enables compile-time static flow analysis and warnings; erased at run time. Contrast with `int?` (`Nullable<int>`), a real runtime struct.
- **`async`/`await`:** Does not create threads; enables non-blocking waiting. Avoid `async void` (except event handlers) and `.Result`/`.Wait()` blocking.
- **EF Core ≠ EF6:** Modern cross-platform ORM, separate from legacy Entity Framework 6.x.
- **Testing assertions:** Use xUnit's built-in `Assert` methods as the default; note that FluentAssertions v8 switched to a commercial license (mention `Shouldly` or `AwesomeAssertions` as free MIT/Apache alternatives).

## 4. Quiz hygiene
- ≥ 8 questions per chapter (target 9–10), covering every lesson.
- Use current lesson slugs (never aliases).
- Zero raw Markdown backticks in `prompt`, `options`, `items`, `pairs`, or `explanation`.
- Balance `single-choice` answers evenly across `a`, `b`, `c`, `d` (~25% each) and vary `multiple-choice` answer sets.
