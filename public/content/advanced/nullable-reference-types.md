---
id: lesson-17
slug: nullable-reference-types
title: "Nullable Reference Types"
level: advanced
order: 17
duration: 22
tags:
  - null-safety
  - nullable
  - warnings
  - null-conditional
  - compile-time
summary: "Preventing NullReferenceException at compile time: the nullable-reference-types feature, the ? annotation and nullable context, the null-conditional and null-coalescing operators, the null-forgiving operator, and the key fact that NRT are compile-time warnings erased at run time."
---

# Learning Objectives

By the end of this lesson you will be able to:

- Explain the **null problem** and how **nullable reference types (NRT)** address it.
- Use the **`?`** annotation, the **null-conditional** (`?.`) and **null-coalescing** (`??`) operators.
- Understand that NRT are **compile-time warnings**, **erased at run time** — not runtime checks.
- Distinguish nullable **reference** types from nullable **value** types (`int?`).

# Why It Matters

The `NullReferenceException` is one of the most common crashes in .NET — famously called the
"billion-dollar mistake". **Nullable reference types** let the compiler warn you *before* you ship,
turning a runtime crash into a compile-time squiggle. Modern .NET templates enable this by default, so
you'll see it in every new project.

# Concept Explanation

### The null problem

Any reference can be `null`, and calling a member on `null` throws:

```csharp
string name = null;
Console.WriteLine(name.Length);   // 💥 NullReferenceException at run time
```

Historically the compiler couldn't warn you — every reference was implicitly nullable.

### Nullable reference types

With the **nullable context** enabled (`<Nullable>enable</Nullable>` in the `.csproj`, on by default in
new projects), reference types split into two:

- `string` — **non-nullable**: the compiler expects it to never be `null`.
- `string?` — **nullable**: may be `null`, and the compiler makes you check before you dereference.

```csharp
string name = "Ada";     // must not be null
string? maybe = null;    // allowed to be null

Console.WriteLine(maybe.Length);   // ⚠️ warning: 'maybe' may be null here
```

The compiler performs **flow analysis**: once you've checked, the warning goes away.

```csharp
if (maybe is not null)
    Console.WriteLine(maybe.Length);   // no warning — proven non-null
```

### Null-conditional and null-coalescing operators

These make null-handling concise:

- **`?.`** and **`?[]`** — call a member/indexer only if not null (else the result is `null`):

  ```csharp
  int? len = maybe?.Length;      // null if 'maybe' is null
  ```

- **`??`** — provide a fallback when the left side is null:

  ```csharp
  string display = maybe ?? "(unknown)";
  ```

- **`??=`** — assign only if currently null:

  ```csharp
  maybe ??= "default";
  ```

### The null-forgiving operator `!`

`expr!` tells the compiler "trust me, this isn't null here", suppressing the warning. Use it **rarely**
and only when you truly know better than the analysis — it silences the safety net.

### NRT are compile-time only

This is the crucial mental model: nullable reference types are **annotations and warnings**, analyzed at
**compile time** and **erased at run time**. `string` and `string?` are the **same runtime type**
(`System.String`). NRT do **not** add runtime null checks — a `null` can still slip in (e.g. from old
code, JSON, or reflection) and cause a `NullReferenceException`. Treat the warnings as a strong guide,
and still validate data crossing your program's boundaries:

```csharp
void Process(string input)
{
    ArgumentNullException.ThrowIfNull(input);   // runtime guard at the boundary
    // ...
}
```

### Versus nullable value types

Don't confuse NRT with **nullable value types**. `int?` is `System.Nullable<int>` — a **real runtime
type** that wraps a value type so it can be `null`, with `.HasValue` and `.Value`. That's a genuine
runtime feature; NRT for references is purely compile-time annotation.

# Key Terminology

- **`NullReferenceException`** — the runtime error from using a `null` reference.
- **Nullable context** — `<Nullable>enable</Nullable>`; turns on NRT analysis.
- **`T?` (reference)** — a nullable reference; the compiler enforces null checks (via warnings).
- **Flow analysis** — the compiler tracking whether a variable might be null at each point.
- **`?.` / `??` / `??=`** — null-conditional access / null-coalescing / null-coalescing assignment.
- **`!` (null-forgiving)** — suppresses a nullability warning; use sparingly.
- **Nullable value type (`int?`)** — `Nullable<T>`, a real runtime type (different from NRT).

# Options and Trade-offs

| Decision | Option A | Option B | How to choose |
| -------- | -------- | -------- | ------------- |
| Handle possible null | check (`is not null`) | `?.`/`??` | Explicit check when branching; `?.`/`??` for concise inline defaults. |
| Silence a warning | fix the code | `!` null-forgiving | Fix the real cause; use `!` only when you can prove non-null and the compiler can't. |
| Boundary data | trust NRT | runtime guard (`ThrowIfNull`) | Always guard external inputs (JSON, APIs) — NRT won't catch those at run time. |

# Worked Example

A method that's honest about nullability and safe at the boundary:

```csharp
public record User(string Name, string? Nickname);   // Nickname may be absent

string DisplayName(User? user)
{
    ArgumentNullException.ThrowIfNull(user);          // runtime guard
    // Prefer nickname if present, else name; both handled without a crash:
    return user.Nickname ?? user.Name;
}

var a = new User("Ada Lovelace", "Ada");
var b = new User("Grace Hopper", null);
Console.WriteLine(DisplayName(a));   // Ada
Console.WriteLine(DisplayName(b));   // Grace Hopper
```

`Nickname` is `string?`, so the compiler *requires* you to handle its possible null — `??` supplies the
fallback. `ThrowIfNull` guards the reference at run time, because NRT alone won't.

# Real World Analogy

NRT are like a **spell-checker** in your writing app: it underlines likely mistakes as you type
(compile time), which is hugely helpful — but it doesn't *stop* you from printing the document with a
typo, and it isn't running once the document is a printed page (run time). You still proofread anything
important coming from outside (guard your inputs).

# Examples

## Example 1 — Basic: fallback with `??`

`string city = address?.City ?? "Unknown";` safely reads a possibly-null chain and supplies a default —
no `if` needed, no crash.

**Why this works:** `?.` short-circuits to null; `??` replaces null with the fallback.

## Example 2 — Real-world: clear API contracts

Marking a method `string? FindEmail(int id)` documents that it may return null, so callers are prompted
by the compiler to handle the "not found" case.

**Why this works:** the `?` communicates intent and the analyzer enforces the check at call sites.

## Example 3 — Pitfall: `!` hiding a real bug

`var name = user!.Name;` silences the warning, but if `user` really is null at run time, you still get a
`NullReferenceException` — you just removed the warning that was trying to help.

**Why this bites:** `!` suppresses the *analysis*, not the *possibility*. NRT don't add runtime checks.

# Common Mistakes

- **Assuming NRT prevent nulls at run time.** They're compile-time warnings, erased at run time; still guard inputs.
- **Sprinkling `!` to quiet warnings.** Fix the cause; `!` removes your safety net.
- **Confusing `int?` with reference nullability.** `int?` is a real runtime type (`Nullable<int>`); `string?` is an annotation.
- **Ignoring nullable warnings.** Treat them like errors; they flag real potential crashes.

# Best Practices

- Keep the **nullable context enabled**; treat nullable warnings as bugs to fix.
- Prefer **non-nullable** references; use `?` only when null is a legitimate value.
- Use **`?.`/`??`** for concise handling; **guard boundaries** with `ArgumentNullException.ThrowIfNull`.
- Reserve **`!`** for the rare case you can prove non-null and the analyzer can't.

# Summary

- Nullable reference types make the compiler **warn** about possible `null` use — a compile-time safety net.
- Enable the **nullable context**; `string` is non-nullable, `string?` is nullable.
- Use **`?.`**, **`??`**, and **`??=`** to handle null concisely; **`!`** suppresses warnings (use rarely).
- NRT are **compile-time only and erased at run time** — still **guard external inputs** at run time.
- Don't confuse NRT with **nullable value types** (`int?` = `Nullable<int>`, a real runtime type).

# Flash Cards

Q: Are nullable reference types enforced at run time?
A: No. They're compile-time annotations and warnings, erased at run time. `string` and `string?` are the same runtime type; a null can still cause a NullReferenceException.

Q: What does `<Nullable>enable</Nullable>` do?
A: Turns on the nullable context so the compiler distinguishes non-nullable (string) from nullable (string?) references and warns about unsafe dereferences.

Q: What does the ?? operator do?
A: Null-coalescing: it returns the left operand if it's non-null, otherwise the right operand — a concise fallback for possibly-null values.

Q: What is the null-forgiving operator (!) and when should you use it?
A: `expr!` suppresses a nullability warning, asserting the value isn't null. Use it rarely, only when you can prove non-null and the compiler can't.

Q: How do nullable reference types differ from nullable value types like int??
A: int? is System.Nullable<int>, a real runtime type wrapping a value type. Reference nullability (string?) is only a compile-time annotation with no runtime representation.

Q: Since NRT don't run at run time, how do you protect against nulls from outside your code?
A: Guard at boundaries — e.g., `ArgumentNullException.ThrowIfNull(x)` — for data from users, JSON, APIs, or reflection.

# Exercises

### Easy
In a nullable-enabled project, declare `string? note = null;`. Print its length safely using `?.` and a
`??` fallback of `0`.

### Medium
Write a method `string Initials(string? fullName)` that guards against null with `ThrowIfNull`, then
returns the first letter of each space-separated part uppercased. Test it with a normal name.

### Challenging
Create a `record Profile(string Name, string? Bio, string? Website)`. Write a `Summary(Profile?)` method
that safely composes a one-line summary, using `??` defaults for the optional fields and a runtime guard
for the profile itself. Explain which checks are compile-time and which are run-time.

# Further Reading

- .NET — *Nullable reference types*: <https://learn.microsoft.com/dotnet/csharp/nullable-references>
- .NET — *Nullable reference types (language reference)*: <https://learn.microsoft.com/dotnet/csharp/language-reference/builtin-types/nullable-reference-types>
- .NET — *Null-conditional operators `?.` and `?[]`*: <https://learn.microsoft.com/dotnet/csharp/language-reference/operators/member-access-operators#null-conditional-operators--and->
- .NET — *`??` and `??=` operators*: <https://learn.microsoft.com/dotnet/csharp/language-reference/operators/null-coalescing-operator>
- .NET — *Nullable value types*: <https://learn.microsoft.com/dotnet/csharp/language-reference/builtin-types/nullable-value-types>
