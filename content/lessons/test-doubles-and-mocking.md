---
slug: test-doubles-and-mocking
title: "Test Doubles, Fakes, and Mocking"
topic: testing-and-deployment
kind: pattern
summary: "Isolate units of code from slow or nondeterministic external dependencies using interface fakes and mocks."
tags:
  - mocking
  - fakes
  - dependency-inversion
  - test-isolation
related:
  - xunit-facts-and-theories
  - assertions-and-fluent-assertions
  - dotnet-test-cli-and-coverage
---

> **In one line:** Substitute interface test doubles (fakes, mocks) for real databases and APIs to isolate unit tests.

## The idea

A true **unit test** tests a single unit of logic in total isolation. If a test talks to a real SQL server, sends real network requests, or reads physical disk files, it is an **integration test**, not a unit test:
- Integration tests are slow (seconds instead of milliseconds).
- Integration tests fail when the network or database server is down, causing flaky builds.

To isolate units of code, developers program against **interfaces** and supply **test doubles** during testing:
- **Fake**: A lightweight working in-memory implementation of an interface (e.g. an `InMemoryOrderRepository` backed by a `List`).
- **Mock / Stub**: A dynamically synthesized object (using libraries like **NSubstitute** or **Moq**) configured to return specific values when methods are invoked, and verify that calls occurred.

| Technique | Implementation | Best For |
|---|---|---|
| **Manual Fake** | Handwritten class implementing interface | Reusable in-memory repositories |
| **Mock (NSubstitute)** | `Substitute.For<T>()` | Verifying specific calls or simulating errors |
| **Real Implementation** | Actual database or cloud service | Full integration / end-to-end tests |

> **Tip:** Modern .NET developers overwhelmingly prefer **NSubstitute** for its clean, lambda-free syntax: `service.GetUser(1).Returns(new User("Alice"));`.

## See it

Define the interface contract and domain service:

```csharp
public interface IPaymentGateway { bool Charge(string id, decimal amount); }
public class CheckoutService(IPaymentGateway gateway)
{
    public bool Process(string id, decimal amount) =>
        amount > 0 && gateway.Charge(id, amount);
}

public class FakePaymentGateway : IPaymentGateway
{
    public decimal LastCharged { get; private set; }
    public bool Charge(string id, decimal amount)
    {
        LastCharged = amount;
        return true;
    }
}
```

Execute isolated unit test using the in-memory fake:

```csharp
[Fact]
public void Process_ValidCharge_ReturnsTrue()
{
    var fake = new FakePaymentGateway();
    var service = new CheckoutService(fake);
    bool result = service.Process("CUST-1", 99m);
    Assert.True(result);
    Assert.Equal(99m, fake.LastCharged);
}
```

## Go deeper

With NSubstitute, the same test becomes:
`var mock = Substitute.For<IPaymentGateway>();`
`mock.Charge("CUST-1", 99m).Returns(true);`
`var service = new CheckoutService(mock);`
`service.ProcessCheckout("CUST-1", 99m);`
`mock.Received(1).Charge("CUST-1", 99m);`
The mock verifies that the charge method was invoked exactly once with those parameters.

## Watch out

- Do not mock concrete classes without virtual members; mocks require interfaces or virtual methods.
- Do not overuse mocks for simple data objects; use real records or classes for DTOs and entities.

## Remember

- Unit tests must run in isolation without touching real databases or networks.
- Interface abstractions allow substituting fakes and mocks in unit tests.
- Fakes and mocking libraries (NSubstitute) verify method calls and simulate failures.
