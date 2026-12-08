---
slug: containerizing-dotnet
title: "Containerizing .NET apps"
topic: publishing-and-shipping
kind: task
summary: "Package .NET 10 services into secure, minimal Linux containers with multi-stage Dockerfiles, chiseled images, or dotnet publish /t:PublishContainer."
goal: "Build small, non-root .NET 10 container images using multi-stage Dockerfiles or the built-in .NET SDK PublishContainer target."
requires: [publishing-and-aot]
aliases: [containerizing-dotnet-apps]
api: ["Dockerfile", "PublishContainer", "aspnet:10.0-noble-chiseled"]
tags: [docker, containers, deployment, production]
related: [publishing-and-aot, project-cafe-web-api]
---
## Why you need it

> **Key idea:** Ship .NET containers using a **two-stage build** (full SDK to compile, tiny **chiseled runtime** to run) or built-in **`dotnet publish /t:PublishContainer`**.

If Corner Café ships the 800+ MB `.NET SDK` image to production, deploys take longer and carry compilers and shells you never need at runtime. Separating the build environment from the runtime image keeps production images small and secure.

## Option 1: Multi-stage `Dockerfile`

Copy `.csproj` and run `dotnet restore` **before** copying all `.cs` files so Docker caches your NuGet layer whenever source files change:

```docker
# Dockerfile
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY CafeApi.csproj .
RUN dotnet restore
COPY . .
RUN dotnet publish -c Release -o /app --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0-noble-chiseled
WORKDIR /app
COPY --from=build /app .
USER $APP_UID
ENTRYPOINT ["dotnet", "CafeApi.dll"]
```

Notice `aspnet:10.0-noble-chiseled`: Microsoft's Ubuntu Chiseled images strip package managers and shells for a tiny attack surface, and `USER $APP_UID` runs the app as non-root. Since .NET 8+, ASP.NET Core container images also listen on port **8080** (`ASPNETCORE_HTTP_PORTS=8080`) by default instead of port 80 so non-root users can bind cleanly.

## Option 2: Built-in SDK containers (no `Dockerfile` needed)

> **You might think:** Every .NET project must maintain a hand-written `Dockerfile` to produce an OCI container image.
>
> **Actually:** Since .NET 8+, the .NET SDK can build an OCI image directly—even without Docker installed locally when pushing to a registry—using `/t:PublishContainer`:

```bash
dotnet publish -c Release /t:PublishContainer -p:ContainerRepository=corner-cafe-api
```

## Try it

**Step 1.** Add the `Dockerfile` above to your `CafeApi` folder alongside a `.dockerignore` file containing `bin/` and `obj/`.

**Step 2.** Build and run locally (if Docker Desktop / Podman is installed), or test the SDK container target:

```bash
docker build -t corner-cafe-api .
docker run --rm -p 8080:8080 corner-cafe-api
```

## Common mistakes

- **Skipping `.dockerignore` for `bin/` and `obj/`.** Copying Windows/macOS `obj/` folders into a Linux container breaks NuGet asset paths during `dotnet publish`. Always ignore `bin/` and `obj/`.
- **Exposing port `80` when mapping a modern .NET container.** Modern .NET container images run non-root on port **8080** by default; map `-p 8080:8080`.
- **Running containers as `root`.** Keep `USER $APP_UID` (already default in chiseled images) so container processes run unprivileged.

## Recap

- Use multi-stage Dockerfiles (`sdk:10.0` → `aspnet:10.0-noble-chiseled`) so production images omit the SDK and shells.
- Copy `.csproj` and run `dotnet restore` before `COPY . .` to maximize Docker layer caching.
- Exclude `bin/` and `obj/` in `.dockerignore`, run as `$APP_UID`, and bind port `8080`.
- Use `dotnet publish /t:PublishContainer` when you want the .NET SDK to build OCI images without a `Dockerfile`.

**You now know how to containerize .NET 10 services.** Next, lesson 20.3 brings the entire course together in the Corner Café Web API capstone project.
