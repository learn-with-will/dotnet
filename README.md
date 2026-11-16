# .NET Learn

Master modern .NET 10 and C# 14 in five-minute bites: syntax, object-oriented design, LINQ, async/await, ASP.NET Core minimal APIs, EF Core, and testing.

Powered by the shared [course-shell](https://github.com/learn-with-will/course-shell).

## Layout

```
dotnet/
├── course.json            # Course identity, theme, landing content
├── content/
│   ├── topics.json        # 12 topics
│   ├── legacy.json        # Mapping from 24 legacy lessons to 100 bites
│   └── lessons/*.md       # 100 bite-sized lessons in Markdown
├── quiz/
│   └── questions.json     # 144 quiz questions
└── prompts/               # Course authoring guidelines
```

## Validation and Development

From the parent `course-shell` repository:

```bash
# Validate content strictly (0 errors, 0 warnings)
npm run validate -- ../dotnet --strict

# Start local course viewer
npm run dev -- ../dotnet
```
