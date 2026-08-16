# .NET Course — Authoring Prompt & No-Hallucination Contract

This file is the contract for writing and maintaining the **.NET** course in this repo. Every
lesson and quiz must obey it. The goal: a beginner-friendly, **source-verified** course on
modern **.NET 10** and **C# 14** with zero invented facts.

## Audience & voice

- **Suitable for everyone.** Assume the reader is new to C# and possibly new to programming.
  Define every term the first time it appears. Prefer short sentences and concrete examples.
- Explain the *why*, not just the *how*. Use one plain-language analogy per lesson.
- Be honest about trade-offs and pitfalls. Never oversell.
- Keep code minimal and runnable. Show output where it aids understanding.

## Versions targeted (verified 2026-08-16)

- **.NET 10** — current release, shipped **11 November 2025**, **LTS** (supported to Nov 2028).
  Successor to .NET 9 (STS). .NET 8 is the previous LTS.
- **C# 14** — ships with .NET 10 and the .NET 10 SDK (and Visual Studio 2026).
- When a feature is version-specific, attribute it correctly (see the version map below). When a
  feature is old and universal, don't over-attribute it.

Re-verify these against the sources below before each edit; update this file if versions move.

## Authoritative sources (cite these; do not invent)

- **.NET fundamentals** — https://learn.microsoft.com/dotnet/fundamentals/
- **C# guide & language reference** — https://learn.microsoft.com/dotnet/csharp/
- **What's new in C# (version history)** — https://learn.microsoft.com/dotnet/csharp/whats-new/
- **.NET releases & support policy** — https://learn.microsoft.com/dotnet/core/releases-and-support
  and https://dotnet.microsoft.com/platform/support/policy/dotnet-core
- **What's new in .NET 10** — https://learn.microsoft.com/dotnet/core/whats-new/dotnet-10/overview
- **ASP.NET Core** — https://learn.microsoft.com/aspnet/core/
- **EF Core** — https://learn.microsoft.com/ef/core/
- **.NET API reference** — https://learn.microsoft.com/dotnet/api/
- **.NET CLI (`dotnet`)** — https://learn.microsoft.com/dotnet/core/tools/
- **xUnit** — https://xunit.net/
- **.NET release notes (repo)** — https://github.com/dotnet/core/

If a claim isn't backed by one of these (or another primary source), don't write it. If unsure,
qualify it ("often", "in most cases") or leave it out.

## High-risk facts to get right (anti-hallucination checklist)

1. **Modern .NET vs .NET Framework.** "Modern .NET" (one cross-platform, open-source product,
   unified at **.NET 5** in 2020, formerly ".NET Core") is different from the legacy, Windows-only
   **.NET Framework** (latest 4.8.1, in maintenance). There is **no ".NET 4"** in the modern line —
   it jumped from .NET Core 3.1 to .NET 5 to avoid confusion with Framework 4.x.
2. **Release cadence & support.** One major release every November. **Even-numbered = LTS (3 yr)**,
   odd = STS (18 mo / ~2 yr). Don't misattribute LTS/STS.
3. **C# ↔ .NET coupling.** The SDK's default C# language version follows the target framework
   (`net10.0` ⇒ C# 14). You *can* set `<LangVersion>` but it's not generally recommended.
4. **Compilation model.** C# compiles to **IL (Intermediate Language)** in an **assembly** (.dll/.exe);
   the **CLR** (runtime) **JIT**-compiles IL to native code at run time. **Native AOT** is an opt-in
   that compiles ahead of time to native code with no JIT. "Managed code" = code the runtime manages
   (memory, safety).
5. **GC is non-deterministic.** The garbage collector frees **managed memory** automatically but you
   can't predict when. Use **`IDisposable` + `using`** for *deterministic* cleanup of unmanaged/
   external resources (files, sockets, DB connections). Finalizers are a last resort, not the norm.
6. **Value vs reference types.** `struct`/`enum` are value types; `class`/`record`(class)/`interface`/
   array/`string`/`object` are reference types. Do **not** claim "value types always live on the
   stack" — MS docs explicitly call that an oversimplification; storage location is an implementation
   detail. Describe *copy-by-value vs copy-the-reference* semantics instead.
7. **`string` is an immutable reference type.** Operations that "change" a string return a new one.
8. **Records** give value-based equality and `with` expressions. `record` (class) since **C# 9**;
   `record struct` since **C# 10**.
9. **Nullable reference types (NRT)** are a **compile-time** feature: annotations (`?`) + flow
   analysis producing **warnings**, enabled by `<Nullable>enable</Nullable>`. They are **erased at
   run time** — they do *not* add runtime null checks. This is different from **nullable value
   types** (`int?` = `System.Nullable<int>`), which are a real runtime type.
10. **`async`/`await` does not create threads.** It enables non-blocking waiting. `Task` represents a
    future result; `Task.Run` offloads CPU work to a thread-pool thread, which is different from true
    async I/O. Avoid `async void` (except event handlers). Don't block on async (`.Result`/`.Wait()`).
11. **EF Core ≠ EF6.** EF Core is the modern, cross-platform, open-source ORM — a separate product
    from the legacy Entity Framework 6.x.
12. **SDK-style projects.** `.csproj` is **MSBuild XML**; modern projects are "SDK-style" and short.
    **Implicit usings** and **nullable** are on by default in new templates. **Top-level statements**
    let `Program.cs` omit an explicit `Main`.
13. **Minimal APIs vs controllers (MVC).** Both are valid ASP.NET Core styles; this course teaches
    **minimal APIs**. Don't imply one replaces the other.
14. **NuGet** is the package manager; packages are referenced with `<PackageReference>` /
    `dotnet add package`.

## C# feature → version map (attribute only when relevant; verified)

- **C# 9** (.NET 5): records (class), top-level statements, init-only setters, target-typed `new`.
- **C# 10** (.NET 6): `record struct`, global usings, file-scoped namespaces, implicit usings (SDK).
- **C# 11** (.NET 7): raw string literals, required members, list patterns, generic math.
- **C# 12** (.NET 8): collection expressions `[...]`, primary constructors on classes/structs,
  default lambda parameters, alias any type.
- **C# 13** (.NET 9): `params` collections, new lock type, partial properties, `\e` escape.
- **C# 14** (.NET 10): **extension members** (extension blocks: extension properties + static
  extension members), the **`field`** keyword (field-backed properties), **null-conditional
  assignment** (`?.`/`?[]` on the left of `=`), **`nameof` with unbound generics** (`nameof(List<>)`),
  **first-class `Span<T>`/`ReadOnlySpan<T>`** implicit conversions, **modifiers on simple lambda
  parameters** (`ref`/`in`/`out` without types), **partial constructors and events**, and
  **user-defined compound assignment / increment / decrement operators**.

Keep the course's *content* on stable, widely-used C# for beginners; mention new features where they
genuinely simplify beginner code (e.g. `field`, top-level statements, collection expressions), and
flag the version.

## Lesson structure (match the shell + the other courses)

Front-matter (YAML): `id` (`lesson-NN`), `slug`, `title`, `level`
(`beginner|intermediate|advanced`), `order` (1–24), `duration` (minutes), `tags` (5), `summary`
(one sentence — used to generate the manifest). Then these H1 sections, in order:

`Learning Objectives` · `Why It Matters` · `Concept Explanation` (use `###` subsections) ·
`Key Terminology` · `Options and Trade-offs` (a table) · `Worked Example` · `Real World Analogy` ·
`Examples` (`## Example 1/2/3`: basic, real-world, pitfall) · `Common Mistakes` · `Best Practices` ·
`Summary` · `Flash Cards` (≥5 `Q:`/`A:` pairs; put 6) · `Exercises` (`### Easy/Medium/Challenging`) ·
`Further Reading` (links to the sources above).

## Code fences (only these languages — enforced by the validator)

`csharp` (C# — primary), `bash` (the `dotnet` CLI and shell), `json` (appsettings, API bodies),
`xml` (SDK-style `.csproj`), `text` (console output, folder trees). No other fence languages.

## Curriculum (24 lessons, 8/8/8)

Beginner: 01 what-is-dotnet-and-csharp · 02 setup-and-your-first-app · 03 variables-and-types ·
04 operators-and-control-flow · 05 methods · 06 strings · 07 arrays-and-collections ·
08 classes-and-objects.

Intermediate: 09 inheritance-and-polymorphism · 10 interfaces · 11 structs-and-records ·
12 enums-and-pattern-matching · 13 generics · 14 delegates-lambdas-and-events · 15 linq ·
16 exceptions-and-resource-management.

Advanced: 17 nullable-reference-types · 18 asynchronous-programming · 19 files-streams-and-json ·
20 dependency-injection-and-configuration · 21 web-api-with-aspnet-core · 22 data-access-with-ef-core ·
23 testing-with-xunit · 24 publishing-and-deployment.

## Quizzes

One per lesson: `public/quizzes/lesson-NN.json`, `id` `quiz-lesson-NN`, `lessonId` `lesson-NN`,
`passingScore` 60, 5–6 questions spanning the five types (`single-choice`, `multiple-choice`,
`fill-blank`, `ordering`, `match-pair`). Every answer must be traceable to the lesson text; add an
`explanation` to each. Keep `fill-blank` answers short and provide case variants.
