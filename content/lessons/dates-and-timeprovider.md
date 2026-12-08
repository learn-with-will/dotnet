---
slug: dates-and-timeprovider
title: "Dates, times and TimeProvider"
topic: files-json-and-dates
kind: task
summary: "Model calendar dates and shift hours with DateOnly and TimeOnly, handle time zones with DateTimeOffset, and inject TimeProvider for testable clocks."
goal: "Pick between DateOnly, TimeOnly, DateTimeOffset, and TimeProvider so time-zone and clock logic stays accurate and testable."
requires: [system-text-json]
aliases: []
api: ["DateOnly", "TimeOnly", "TimeProvider"]
tags: [dates, time, timeprovider, testing]
related: [system-text-json, xunit-testing]
---
## Why you need it

> **Key idea:** Use **`DateOnly`** for calendar dates, **`TimeOnly`** for daily hours, **`DateTimeOffset`** for exact moments, and **`TimeProvider`** instead of `DateTime.Now`.

Corner Café opens at `07:30` daily, logs holiday dates, timestamps orders across time zones, and runs a 2:00 PM–5:00 PM happy hour. Using raw `DateTime.Now` everywhere mixes local server time with UTC and makes happy-hour unit tests impossible to control.

## Modern .NET date and time types

> **`TimeProvider`:** a built-in .NET 8+ clock abstraction (`TimeProvider.System`) that lets production code read real time while unit tests supply a fake clock.

| Type | What it represents | Café Example |
|---|---|---|
| `DateOnly` | Calendar date with no time or zone | `new DateOnly(2026, 11, 15)` (opening day) |
| `TimeOnly` | Time of day with no date | `new TimeOnly(7, 30)` (opens at 7:30 AM) |
| `DateTimeOffset` | Exact point in time plus UTC offset | Receipt timestamp stored in logs/DB |
| `TimeSpan` | Duration between two moments | `TimeSpan.FromMinutes(15)` (brew SLA) |

```csharp
// TimeDemo.cs
var openDate = new DateOnly(2026, 11, 15);
var openTime = new TimeOnly(7, 30);
Console.WriteLine($"Opening: {openDate:yyyy-MM-dd} at {openTime:HH:mm}");

DateTimeOffset utcNow = TimeProvider.System.GetUtcNow();
TimeZoneInfo nyZone = TimeZoneInfo.FindSystemTimeZoneById("America/New_York");
DateTimeOffset nyTime = TimeZoneInfo.ConvertTime(utcNow, nyZone);
Console.WriteLine($"UTC: {utcNow:HH:mm}, NY offset: {nyTime.Offset}");

static bool IsHappyHour(TimeProvider clock)
{
    int hour = clock.GetLocalNow().Hour;
    return hour >= 14 && hour < 17;
}
Console.WriteLine($"Happy hour now? {IsHappyHour(TimeProvider.System)}");
```

**Result (sample run):**

```text
Opening: 2026-11-15 at 07:30
UTC: 12:31, NY offset: -05:00:00
Happy hour now? False
```

> **You might think:** `DateTime.Now` is safe to save in databases and logs everywhere.
>
> **Actually:** `DateTime.Now` carries the server's local time zone, which shifts on cloud Linux hosts (usually UTC) and during daylight saving changes. Store `DateTimeOffset` (or UTC) and convert with `TimeZoneInfo` only when displaying to a user.

## Try it

**Step 1.** Create `ClockTest.cs` with a custom `FakeClock : TimeProvider` subclass so you can test `IsHappyHour` deterministically at `15:00` local time:

```csharp
// ClockTest.cs
var afternoon = new FakeClock(new DateTimeOffset(2026, 12, 8, 15, 0, 0, TimeSpan.Zero));
Console.WriteLine($"At 15:00 happy hour? {IsHappyHour(afternoon)}");

static bool IsHappyHour(TimeProvider clock) => clock.GetUtcNow().Hour is >= 14 and < 17;

sealed class FakeClock(DateTimeOffset fixedUtc) : TimeProvider
{
    public override DateTimeOffset GetUtcNow() => fixedUtc;
}
```

**Step 2.** Run `dotnet run ClockTest.cs` and confirm `At 15:00 happy hour? True` prints reliably at any time of day.

## Common mistakes

- **Storing `DateTime.Now` in persisted orders or logs.** Cloud servers usually run in UTC while laptops run in local time. Save UTC (`clock.GetUtcNow()`) as `DateTimeOffset`.
- **Using `DateTime` when you only want a birthday or store hours.** Adding `00:00:00` time-of-day to a birthday causes off-by-one-day bugs across time zones; use `DateOnly` and `TimeOnly`.
- **Calling `DateTime.UtcNow` directly inside business logic.** Inject `TimeProvider` so tests never have to wait for real wall-clock time.

## Recap

- Use `DateOnly` for calendar dates and `TimeOnly` for daily opening/closing times.
- Store timestamps as `DateTimeOffset` in UTC (`GetUtcNow()`) and convert with `TimeZoneInfo` for display.
- Inject `TimeProvider` (`TimeProvider.System` in production) so time-dependent rules can be tested cleanly without waiting on the real clock.

**You have finished chapter 13.** Next, chapter 14 closes Track 2 with automated unit testing in xUnit and the Corner Café order manager project.
