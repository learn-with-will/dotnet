# Diagnosis: .NET Course (Pre-Revamp Audit)

Audited on 2026-12-08 against `dotnet/` (`main` at commit `669e500`).

## Quantitative Snapshot
- **Format:** `bites` on `course-shell` (12 flat topics, A–Z ordering inside each topic, 0 tracks, 0 projects, 0 glossary).
- **Lessons:** 100 bites, 45,457 total words, avg 455 words (min 370, max 546), avg ~3 min.
- **Kinds:** 32 `concept`, 31 `technique`, 15 `pattern`, 14 `api`, 5 `tool`, 3 `pitfall`.
- **Visuals:** 0 diagrams across 100 lessons (100% table-only), 100/100 have mandatory *Go deeper* and *Watch out*.
- **Quiz bank:** 144 questions across 12 topics (67 `single-choice`, 24 `multiple-choice`, 24 `fill-blank`, 24 `match-pair`, 5 `ordering`). 95 of 100 bites have a quiz question attached (5 uncovered).
- **Legacy map:** 24 entries (`lesson-01`..`lesson-24`) covering all 100 bite slugs with 0 collisions.

## Key Problems Found
1. **Cross-file and in-file copy-pasted boilerplate in 55% of lessons:** `55 / 100` bites share 12 verbatim boilerplate paragraphs pasted across lessons to pad word count (for example, `Static typing in C# provides rigorous memory safety...` appears 11 times across 8 files, and `Understanding the interplay between the .NET compilation pipeline...` appears 10 times across 8 files). Furthermore, `17 / 100` files paste the identical paragraph twice back-to-back (e.g., `dotnet-sdk-and-cli.md`, `minimal-api-fundamentals.md`).
2. **Severe quiz answer-position bias + raw backticks:** `52 / 67` (`77.6%`) `single-choice` answers are `"b"` (`a: 7, b: 52, c: 7, d: 1`). `22 / 24` (`91.7%`) `multiple-choice` answers are `["a","b","c"]`. `course-shell` renders options in JSON order without shuffling, making test-taking predictable. `5 / 100` bites have no quiz question, and `2` questions contain raw Markdown backticks rendered literally as `` ` ``.
3. **A–Z topic ordering and standalone pitfalls:** Inside each topic, lessons sort alphabetically rather than pedagogically, and 3 standalone `pitfall` bites separate mistakes from the lessons that teach the correct technique.
4. **Major curriculum and .NET 10 / C# 14 gaps:**
   - Zero hands-on `build` projects and zero `troubleshoot` debugging lessons.
   - Zero coverage of C# 14 extension members (`extension(...)` blocks) and minimal coverage of the `field` keyword (`1` mention) and C# 12 primary constructors (`2` mentions).
   - Omits `.NET 10` file-based apps (`dotnet run app.cs`), `ILogger` structured logging, `IHttpClientFactory`, `DateOnly`/`TimeOnly`/`TimeProvider`, `Span<T>`/`ReadOnlySpan<T>`, and `ProblemDetails`.
   - Recommends `FluentAssertions` without noting its v8 commercial license change.
5. **Stale metadata & prompt drift:** `course.json` advertises `"five-minute bites"`, `prompts/dotnet-study-pathway.md` still describes the deleted 24-lesson React app (Flash Cards / Exercises), and `prompts/dotnet-authoring-prompt.md` describes the old `Learning Objectives` / `Worked Example` format.
