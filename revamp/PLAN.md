# .NET Course: Revamp Plan

Approved, 2026-12-08. Goal: rebuild the `.NET` course in the same **guided** format as the Python revamp (`python`)—an ordered path of tracks and chapters, noun-based chapter and lesson titles, complete topic lessons written in plain English, one cohesive running example (**Corner Café**), evenly balanced quizzes, and every code snippet, output, and compiler error verified locally on **.NET 10 (SDK 10.0.401) & C# 14**.

## Summary of Decisions (Approved)
- **Scope:** 3 tracks, 20 chapters, 60 lessons (17 `concept`, 36 `task`, 5 `build`, 2 `troubleshoot`), absorbing all 100 existing .NET bites (1 kept primary: `dotnet-platform-and-csharp`; 99 aliases) with zero alias/legacy collisions, plus 5 progressive Corner Café projects, 2 `Fix it` debugging/troubleshooting lessons, and modern .NET 10 / C# 14 gap fills.
- **Running example:** **Corner Café** (matching Python, Angular, TypeScript, React, Web Performance, Cybersecurity, Kafka, and Claude).
- **.NET target:** **.NET 10 (LTS) & C# 14** verified locally on `.NET SDK 10.0.401` (covering file-based apps `dotnet run app.cs`, C# 14 `extension(...)` blocks, `field` keyword, `?.=` null-conditional assignment, first-class `Span<T>`/`ReadOnlySpan<T>` conversions, `nameof(List<>)`, plus `CountBy`/`AggregateBy`, `TimeProvider`, `ILogger`, `IHttpClientFactory`, Minimal APIs, EF Core, and xUnit).
- **Worktree:** Sibling worktree `dotnet-revamp` on branch `revamp/topics` from `main` (`669e500`), keeping live `dotnet/` untouched until publish approval.

## Execution Steps
- **Step 1:** Worktree `dotnet-revamp`, `revamp/DIAGNOSIS.md`, `revamp/PLAN.md`, `revamp/OUTLINE.md`, `prompts/dotnet-authoring-prompt.md`, `course.json`, `content/topics.json`, `content/legacy.json`.
- **Step 2:** Isolated `.NET 10` scratch verification harness + 2 pilot lessons (`1.1 dotnet-platform-and-csharp` and `6.2 method-parameters`) + glossary & sample quiz questions.
- **Step 3:** Track 1 (Chapters 1–7, 21 lessons incl. 3 Corner Café projects) with 0 Track 1 readability notes, committed per chapter.
- **Step 4:** Track 2 (Chapters 8–14, 22 lessons incl. Corner Café order manager project), committed per chapter.
- **Step 5:** Track 3 (Chapters 15–20, 17 lessons incl. 2 `troubleshoot` lessons and the Corner Café Web API capstone), committed per chapter.
- **Step 6:** Finalize balanced `quiz/questions.json`, `content/glossary.json`, `course.json`, `README.md`; pass `validate --strict`, full self-audit, and `course-shell` production build.
