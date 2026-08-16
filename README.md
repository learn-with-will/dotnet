# .NET Learning Portal

A **frontend-only** .NET course: read Markdown lessons, take quizzes, and track your
progress — all in the browser. No sign-up, no backend.

## What this is

The portal shell is built with React 19, Vite, TypeScript, React Router, Tailwind CSS v4,
`marked`, and PrismJS. It renders a **24-lesson curriculum** for **.NET 10 / C# 14** that
takes you from "what is .NET?" through the C# language — types, control flow, methods,
collections, and OOP — on to generics, LINQ, and async/await, and finally to building real
apps: a Web API with ASP.NET Core, data access with EF Core, testing with xUnit, and
publishing. Every lesson is written in plain, welcoming English and verified against primary
sources (see **Sources** below).

Progress, bookmarks, and quiz scores live in `localStorage` under `dotnet-learning-*` keys,
so nothing leaves your machine.

## Run it locally

```bash
npm install
npm run dev      # start the dev server
npm run build    # type-check + production build into dist/
npm run preview  # serve the production build
```

## How the content works

The app is **data-driven** — adding a lesson needs no code changes:

1. Write the lesson Markdown in `public/content/<level>/<slug>.md` with YAML front-matter
   (including a `summary`).
2. Add a quiz at `public/quizzes/lesson-NN.json`.
3. Regenerate `public/content/course-manifest.json` from the front-matter (the manifest is
   generated, so it can't drift).

> **Code fences** must declare one of the highlighted languages: `csharp` (alias `cs`),
> `bash`, `json`, `xml` (SDK-style `.csproj`), or `text` (console output and folder trees);
> see `src/core/prism.ts`.

## Curriculum

**Beginner — C# & .NET fundamentals:** what is .NET & C#? · setup & your first app ·
variables & types · operators & control flow · methods · strings · arrays & collections ·
classes & objects.

**Intermediate — object-oriented C# & everyday tools:** inheritance & polymorphism ·
interfaces · structs & records · enums & pattern matching · generics · delegates, lambdas &
events · LINQ · exceptions & resource management.

**Advanced — building real .NET apps:** nullable reference types · asynchronous programming ·
files, streams & JSON · dependency injection & configuration · a Web API with ASP.NET Core ·
data access with EF Core · testing with xUnit · publishing & deployment (capstone).

## Accuracy: no hallucination

Every language rule, API, default, and version claim is verified against primary sources. The
per-lesson authoring contract lives in `prompts/dotnet-authoring-prompt.md`, and the
phase-by-phase overview in `prompts/dotnet-study-pathway.md`.

**Sources:**

- **.NET fundamentals & C# guide** — <https://learn.microsoft.com/dotnet/> — the primary
  anchor for how the platform and language work.
- **C# language reference & "what's new"** — <https://learn.microsoft.com/dotnet/csharp/> —
  for syntax and version-specific features (C# 14 ships with .NET 10).
- **.NET releases & support policy** —
  <https://learn.microsoft.com/dotnet/core/releases-and-support> — LTS/STS and versioning.
- **ASP.NET Core** — <https://learn.microsoft.com/aspnet/core/> — and **EF Core** —
  <https://learn.microsoft.com/ef/core/>.
- **.NET API reference** — <https://learn.microsoft.com/dotnet/api/> — for exact type and
  method behavior.

## Deploying

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds with
`BASE_PATH=/<repo>/` and publishes `dist/` to GitHub Pages.

---

React 19 · Vite · TypeScript · React Router · Tailwind CSS v4 · marked · PrismJS ·
localStorage.
