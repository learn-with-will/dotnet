---
slug: standard-exceptions-and-custom-types
title: "Standard Exceptions and Custom Error Types"
topic: linq-and-exceptions
kind: pattern
summary: "Throw standard BCL exceptions like ArgumentNullException or design custom exception types for domain errors."
tags:
  - exceptions
  - domain-errors
  - bcl
  - custom-exceptions
related:
  - try-catch-and-finally
  - idisposable-and-using-statements
  - garbage-collector-suppression
---

> **In one line:** Use standard BCL exception types for programmatic bugs, and derive from Exception for specific domain business errors.

## The idea

Exceptions communicate unexpected failures to calling code. The .NET Base Class Library provides standard exception classes tailored for common programmatic errors:

- **`ArgumentNullException`**: A required method argument was null.
- **`ArgumentOutOfRangeException`**: An argument value fell outside permitted ranges (e.g. index < 0).
- **`InvalidOperationException`**: The method call is invalid given the object's current state (e.g. trying to read an un-opened database connection).
- **`KeyNotFoundException`**: An indexed dictionary lookup failed.

When building domain-driven applications, standard BCL exceptions may fail to capture business context. In those scenarios, define a **custom exception** by inheriting from **`System.Exception`**.

| Exception Class | When to Throw | Example |
|---|---|---|
| `ArgumentException` | Invalid argument passed | Empty string passed for non-empty ID |
| `ArgumentOutOfRangeException` | Numerical argument out of bounds | Quantity < 1 |
| `InvalidOperationException` | State prevents operation | Drawing funds from closed account |
| Custom `OrderException` | Domain-specific rule violated | Insufficient inventory for checkout |

> **Tip:** Modern C# provides convenient argument guard helpers: `ArgumentNullException.ThrowIfNull(user);` and `ArgumentOutOfRangeException.ThrowIfNegative(amount);`.

## See it

Implement built-in argument guards and a custom business exception:

```csharp
// Custom domain exception
public class InsufficientFundsException(decimal balance, decimal amount)
    : Exception($"Cannot withdraw {amount:C}. Available balance is only {balance:C}.")
{
    public decimal Balance { get; } = balance;
    public decimal AttemptedAmount { get; } = amount;
}

public class BankAccount(decimal initialBalance)
{
    public decimal Balance { get; private set; } = initialBalance;

    public void Withdraw(decimal amount)
    {
        // Modern .NET built-in argument guard
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(amount);

        if (amount > Balance)
        {
            throw new InsufficientFundsException(Balance, amount);
        }

        Balance -= amount;
    }
}
```

The custom exception communicates domain data (`Balance`, `AttemptedAmount`) cleanly to error handlers.

## Go deeper

Exceptions should be reserved for **exceptional conditions**, not expected control flow. If checking user credentials fails on a login form, returning a `Result` object or boolean is faster and cleaner than throwing an exception. Exception instantiation captures stack frames, which incurs substantial CPU overhead if thrown frequently in hot loops.

## Watch out

- Do not throw generic System.Exception or ApplicationException; throw specific BCL or custom types.
- Do not use exceptions for expected, normal application flow control (e.g. user entered wrong password).

## Remember

- Use standard BCL exceptions (ArgumentNullException, InvalidOperationException) for argument and state errors.
- Leverage built-in ArgumentNullException.ThrowIfNull guard methods.
- Derive from System.Exception when creating domain-specific business exceptions.
