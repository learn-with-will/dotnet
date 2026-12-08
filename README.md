# .NET Learn

The content of the .NET course at <https://learn-with-will.github.io/dotnet/>: **60 guided lessons**
across **3 tracks** and **20 chapters**, plus a balanced bank of quiz questions and a glossary.
Every code snippet, output, and compiler/runtime diagnostic is verified on **.NET 10 (LTS) & C# 14**.

## Course path

- **Track 1 — Foundations** (Chapters 1–7, 21 lessons): .NET setup & file-based apps, built-in types & `decimal`, value vs reference semantics, strings & `StringBuilder`, operators & `switch` expressions, collections, methods & `params`, classes & C# 14 `field` properties, plus 3 Corner Café projects.
- **Track 2 — Building real programs** (Chapters 8–14, 22 lessons): Inheritance & interfaces, structs/records/pattern matching, generics/delegates/C# 14 `extension(...)` members, LINQ & deferred execution, nullable reference types (`?.=`) & `IDisposable`, files/`System.Text.Json`/`TimeProvider`, and xUnit testing, plus the Corner Café Order Manager project.
- **Track 3 — Production .NET** (Chapters 15–20, 17 lessons): `async`/`await` & deadlock troubleshooting, DI lifetimes/Options/`ILogger`/`IHttpClientFactory`, ASP.NET Core 10 Minimal APIs (`AddValidation()`, `TypedResults`, OpenAPI), EF Core SQLite, `Span<T>` & stack-trace debugging, Native AOT/containers, and the Corner Café Web API capstone.

This repository holds **content only**. The site itself (lesson reader, quizzes, progress,
optional sign-in) is the shared [course shell](https://github.com/learn-with-will/course-shell).

```text
course.json              name, brand colours, tracks, kinds, home copy, code languages
content/topics.json      the 20 chapters in learning order
content/lessons/*.md     one guided lesson per file (60 lessons)
content/glossary.json    plain-English definitions mapped to first-use lessons
content/legacy.json      old URL redirects → guided lessons
quiz/questions.json      balanced question bank (all 5 question types)
revamp/                  diagnosis, outline, and revamp plan
prompts/                 guided authoring contract & .NET 10 / C# 14 checklist
```

## Working on the course

Clone `course-shell` next to this folder, then run its commands (Node 22.18+ required):

```bash
git clone --depth 1 https://github.com/learn-with-will/course-shell.git ../course-shell
cd ../course-shell
npm ci
npm run dev -- ../dotnet                 # live preview at http://localhost:4200
npm run validate -- ../dotnet --strict   # the release gate run by CI
```

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`, which calls `course-shell`'s reusable
workflow to validate in strict mode, build, and deploy to GitHub Pages.
