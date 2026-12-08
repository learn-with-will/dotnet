# .NET Course Outline (Guided, Noun-Based Topics)

Approved outline, 2026-12-08. Target: **.NET 10 (LTS) & C# 14** (verified on `.NET SDK 10.0.401`). Running example: **Corner Café**.

**Totals:** 3 tracks, 20 chapters, 60 lessons (17 `concept`, 36 `task`, 5 `build`, 2 `troubleshoot`). Absorbs all 100 old bite slugs (1 kept primary: `dotnet-platform-and-csharp`; 99 aliases) and remaps all 24 legacy entries.

## Track 1: Foundations (`foundations`, beginner)

### 1. .NET and your setup (`getting-started`)
_What .NET and C# are, how the CLR compiles and runs code, and how to create projects and add NuGet packages._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 1.1 | What .NET and C# are | `dotnet-platform-and-csharp` | concept | `dotnet-platform-and-csharp`, `clr-il-and-jit`, `managed-code-and-gc`, `modern-dotnet-vs-framework`, `releases-lts-and-sts` |
| 1.2 | The .NET SDK and CLI | `dotnet-sdk-and-first-app` | task | `dotnet-sdk-and-cli`, `top-level-statements` |
| 1.3 | Projects, files and NuGet packages | `projects-and-nuget` | task | `anatomy-of-a-project-file`, `nuget-package-management` |

### 2. Variables and types (`types-and-variables`)
_Built-in C# types, exact decimal money math, value versus reference semantics, and safe conversions._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 2.1 | Built-in types and decimal | `built-in-types` | concept | `built-in-types-and-decimal`, `type-inference-with-var` |
| 2.2 | Value types and reference types | `value-and-reference-types` | concept | `value-vs-reference-types` |
| 2.3 | Conversions, parsing and casting | `conversions-and-parsing` | task | `type-conversions-and-casting` |

### 3. Strings and text (`strings-and-text`)
_Immutable UTF-16 strings, safe comparisons, interpolation, StringBuilder, and a receipt formatter project._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 3.1 | Strings, immutability and comparison | `strings-and-comparison` | concept | `string-immutability`, `string-comparison-and-searching` |
| 3.2 | String formatting and StringBuilder | `string-formatting-and-builder` | task | `string-interpolation-and-literals`, `stringbuilder-for-loops` |
| 3.3 | Project: the café receipt formatter | `project-receipt-formatter` | build | *(new)* |

### 4. Operators and control flow (`control-flow`)
_Arithmetic and logic operators, conditionals, switch expressions, and loops in C#._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 4.1 | Operators and conditionals | `operators-and-conditionals` | concept | `arithmetic-and-logical-operators`, `if-else-and-ternary` |
| 4.2 | Switch statements and expressions | `switch-expressions` | task | `switch-statements-and-expressions` |
| 4.3 | Loops and iteration | `loops-and-iteration-guide` | task | `loops-and-iteration` |

### 5. Collections (`collections`)
_Fixed-size arrays, growable Lists, key-value Dictionaries, HashSets, and C# collection expressions._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 5.1 | Arrays and List | `arrays-and-lists` | task | `fixed-size-arrays`, `generic-list` |
| 5.2 | Dictionaries, HashSets and collection expressions | `dictionaries-and-sets` | task | `dictionaries-and-hashsets`, `collection-expressions` |
| 5.3 | Project: the menu and stock tracker | `project-menu-tracker` | build | *(new)* |

### 6. Methods (`methods-basics`)
_Method signatures, overloading, optional and named arguments, ref/out/in, params collections, and an order CLI._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 6.1 | Declaring methods and overloading | `declaring-methods` | task | `method-declaration-and-returns`, `method-overloading-and-expression-bodied` |
| 6.2 | Parameters: defaults, ref, out and params | `method-parameters` | task | `optional-and-named-arguments`, `passing-by-reference` |
| 6.3 | Project: Corner Café order calculator | `project-cafe-order-cli` | build | *(new)* |

### 7. Classes and objects (`classes-and-oop`)
_Fields, properties with the C# 14 field keyword, constructors, static members, and access modifiers._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 7.1 | Classes, fields and properties | `classes-and-properties` | concept | `classes-fields-and-properties` |
| 7.2 | Constructors, initializers and static members | `constructors-and-static` | task | `constructors-and-initializers`, `static-members-and-classes` |
| 7.3 | Access modifiers and encapsulation | `access-modifiers` | concept | `access-modifiers-and-scope` |

## Track 2: Building real programs (`real-programs`, intermediate)

### 8. Inheritance and interfaces (`inheritance-and-interfaces`)
_Class inheritance, virtual dispatch, abstract and sealed types, and interface contracts._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 8.1 | Inheritance, virtual and override | `inheritance-and-polymorphism-guide` | concept | `class-inheritance-basics`, `virtual-and-override` |
| 8.2 | Abstract and sealed classes | `abstract-and-sealed` | concept | `abstract-classes-and-members`, `sealed-classes-and-methods` |
| 8.3 | Interfaces and BCL contracts | `interfaces-and-contracts` | task | `defining-and-implementing-interfaces`, `multiple-interface-implementation`, `common-bcl-interfaces`, `dependency-abstraction-with-interfaces` |

### 9. Structs, records and pattern matching (`data-modeling-and-patterns`)
_Value structs, immutable records with non-destructive mutation, enum flags, and deep pattern matching._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 9.1 | Structs and value semantics | `structs-and-readonly` | concept | `structs-and-value-semantics`, `reference-vs-value-equality` |
| 9.2 | Records and with expressions | `records-and-with` | task | `records-and-value-equality`, `record-structs-and-with-expressions` |
| 9.3 | Enums and Flags | `enums-and-flags-guide` | task | `enums-and-flags` |
| 9.4 | Pattern matching in depth | `pattern-matching-guide` | task | `type-and-declaration-patterns`, `property-and-relational-patterns`, `switch-expressions-and-when-guards` |

### 10. Generics, delegates and extensions (`generics-and-delegates`)
_Generic types with constraints and variance, delegates and lambdas, events, and C# 14 extension members._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 10.1 | Generics, constraints and variance | `generics-and-constraints` | concept | `generic-classes-and-methods`, `generic-constraints-where`, `default-values-in-generics`, `variance-in-generics` |
| 10.2 | Delegates, Action, Func and lambdas | `delegates-and-lambdas` | task | `delegates-as-type-safe-pointers`, `built-in-action-and-func`, `lambda-expressions-and-closures` |
| 10.3 | Events and C# 14 extension members | `events-and-extensions` | task | `events-and-eventhandlers` |

### 11. LINQ (`linq-queries`)
_Querying, filtering, projecting, grouping, aggregating, and understanding deferred execution._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 11.1 | LINQ filtering and projection | `linq-filtering-and-projection` | task | `linq-method-and-query-syntax`, `filtering-and-projecting` |
| 11.2 | Ordering, grouping and aggregation | `linq-ordering-and-aggregation` | task | `ordering-and-grouping`, `aggregation-and-quantifiers` |
| 11.3 | Deferred execution and materialization | `linq-deferred-execution` | concept | `deferred-execution-and-materialization` |

### 12. Null safety and exceptions (`null-safety-and-exceptions`)
_Nullable reference types, C# 14 null-conditional assignment, exception handling, and IDisposable._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 12.1 | Nullable reference types and null operators | `nullable-reference-types-guide` | concept | `nullable-context-and-annotations`, `null-forgiving-and-null-coalescing`, `null-conditional-navigation`, `compiler-flow-analysis-attributes` |
| 12.2 | Exceptions and error handling | `exceptions-and-error-handling` | task | `try-catch-and-finally`, `standard-exceptions-and-custom-types` |
| 12.3 | IDisposable, using and resource cleanup | `disposable-and-using` | task | `idisposable-and-using-statements`, `garbage-collector-suppression` |

### 13. Files, JSON and dates (`files-json-and-dates`)
_Working with files, streams, System.Text.Json source generation, and DateOnly/TimeOnly/TimeProvider._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 13.1 | Files, directories and streams | `files-and-streams` | task | `file-and-directory-apis`, `streams-and-readers` |
| 13.2 | JSON serialization with System.Text.Json | `system-text-json` | task | `json-serialization-system-text-json`, `json-attributes-and-source-generation` |
| 13.3 | Dates, times and TimeProvider | `dates-and-timeprovider` | task | *(new)* |

### 14. Testing with xUnit (`testing`)
_Testing .NET code with xUnit Facts and Theories, fakes, coverage, and a café order manager project._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 14.1 | Unit testing with xUnit | `xunit-testing` | task | `xunit-facts-and-theories`, `assertions-and-fluent-assertions` |
| 14.2 | Test doubles, fakes and coverage | `test-doubles-and-coverage` | task | `test-doubles-and-mocking`, `dotnet-test-cli-and-coverage` |
| 14.3 | Project: Corner Café order manager | `project-cafe-order-manager` | build | *(new)* |

## Track 3: Production .NET (`production`, advanced)

### 15. Asynchronous programming (`async-programming`)
_Non-blocking I/O with async/await, coordinating Tasks with cancellation, and fixing deadlocks._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 15.1 | Async, await and Task mechanics | `async-await-mechanics` | concept | `async-and-await-mechanics`, `task-vs-thread` |
| 15.2 | Coordinating tasks and cancellation | `tasks-and-cancellation` | task | `cancellation-tokens`, `coordinating-tasks` |
| 15.3 | Avoiding async void and deadlocks | `async-pitfalls-and-fixes` | troubleshoot | `avoiding-async-void-and-deadlocks` |

### 16. Dependency injection, config and logging (`di-and-config`)
_Service lifetimes, configuration binding with Options, structured ILogger, and IHttpClientFactory._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 16.1 | Dependency injection and lifetimes | `dependency-injection-guide` | concept | `service-lifetimes-transient-scoped-singleton`, `service-collection-and-provider` |
| 16.2 | Configuration and the Options pattern | `configuration-and-options` | task | `configuration-providers-and-appsettings`, `options-pattern-and-binding` |
| 16.3 | Structured logging and HttpClient | `logging-and-httpclient` | task | *(new)* |

### 17. Web APIs with ASP.NET Core (`aspnet-core-apis`)
_Minimal APIs, parameter binding, TypedResults, middleware, ProblemDetails, and OpenAPI._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 17.1 | Minimal APIs, routing and binding | `minimal-apis-and-routing` | task | `minimal-api-fundamentals`, `route-parameters-and-model-binding` |
| 17.2 | TypedResults, middleware and errors | `typed-results-and-middleware` | task | `typed-results-and-status-codes` |
| 17.3 | OpenAPI and endpoint metadata | `openapi-and-metadata` | task | `openapi-and-endpoint-metadata` |

### 18. Data access with EF Core (`ef-core`)
_DbContext models, Fluent API relationships, EF Core migrations, and AsNoTracking queries._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 18.1 | DbContext, entities and relationships | `efcore-models-and-dbcontext` | concept | `efcore-dbcontext-and-dbset`, `configuring-entities-and-relationships` |
| 18.2 | Migrations and schema evolution | `efcore-migrations` | task | `migrations-and-database-updates` |
| 18.3 | Querying, tracking and performance | `efcore-querying-and-tracking` | task | `querying-and-tracking-with-efcore` |

### 19. Performance and diagnostics (`performance-and-diagnostics`)
_Low-allocation slicing with Span and ReadOnlySpan in C# 14, and diagnosing runtime errors._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 19.1 | Span, Memory and low-allocation C# | `span-and-memory` | concept | *(new)* |
| 19.2 | Reading stack traces and debugging | `debugging-dotnet-apps` | troubleshoot | *(new)* |

### 20. Publishing and shipping (`publishing-and-shipping`)
_Publish modes, Native AOT, container images, and the Corner Café Web API capstone project._
| # | Lesson | Slug | Kind | Absorbs |
|---|---|---|---|---|
| 20.1 | Publish modes, trimming and Native AOT | `publishing-and-aot` | task | `dotnet-publish-framework-dependent`, `ready-to-run-and-trimming`, `native-aot-compilation` |
| 20.2 | Containerizing .NET apps | `containerizing-dotnet` | task | `containerizing-dotnet-apps` |
| 20.3 | Project: Corner Café Web API | `project-cafe-web-api` | build | `capstone-complete-aspnet-service` |
