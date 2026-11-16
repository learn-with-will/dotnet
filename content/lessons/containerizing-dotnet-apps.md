---
slug: containerizing-dotnet-apps
title: "Containerizing .NET Applications"
topic: testing-and-deployment
kind: pattern
summary: "Package .NET microservices into secure, minimal Linux container images with built-in SDK publishing or Dockerfiles."
tags:
  - docker
  - containers
  - oci
  - microservices
related:
  - dotnet-publish-framework-dependent
  - native-aot-compilation
  - capstone-complete-aspnet-service
---

> **In one line:** Package .NET applications into production Docker containers using multi-stage Dockerfiles or built-in SDK container publishing.

## The idea

Containers (Docker, OCI) are the standard unit of deployment for modern cloud computing platforms like Kubernetes, Azure Container Apps, and AWS ECS.

When containerizing .NET applications, follow best practices:
1. **Multi-Stage Builds**: Use a full .NET SDK image to build and publish the app, and copy *only* the compiled binaries into a minimal ASP.NET runtime image.
2. **Minimal Base Images**: Microsoft publishes official, secure container images on the Microsoft Artifact Registry (`mcr.microsoft.com/dotnet/aspnet`), including lightweight **Alpine Linux** and **Chiseled Ubuntu** images.
3. **Non-Root User**: Modern .NET images run as an unprivileged user (`app`) by default on port `8080`, adhering to container security standards.

| Image Type | Base OS | Compressed Size | Use Case |
|---|---|---|---|
| `aspnet:10.0` | Debian / Ubuntu | ~100 MB | Standard compatibility |
| `aspnet:10.0-alpine` | Alpine Linux | ~45 MB | Minimal footprint |
| `aspnet:10.0-chiseled` | Distroless Ubuntu | ~35 MB | Hardened security (no shell, non-root) |

> **Tip:** Modern .NET SDKs can publish containers directly without even writing a Dockerfile: `dotnet publish -t:PublishContainer`.

## See it

Containerize an ASP.NET Core web service with a production multi-stage Dockerfile:

```docker
# Stage 1: Build using .NET 10 SDK
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Copy project file and restore dependencies (cached layer)
COPY ["MyApi.csproj", "./"]
RUN dotnet restore

# Copy source code and publish release binaries
COPY . .
RUN dotnet publish -c Release -o /app/publish

# Stage 2: Runtime image (hardened Chiseled Ubuntu)
FROM mcr.microsoft.com/dotnet/aspnet:10.0-noble-chiseled AS final
WORKDIR /app
COPY --from=build /app/publish .

# Runs as unprivileged 'app' user on port 8080 by default
EXPOSE 8080
ENTRYPOINT ["dotnet", "MyApi.dll"]
```

The final container contains zero build tools or source code, maximizing security and minimizing image size.

## Go deeper

**Chiseled Ubuntu** images contain only the exact operating system libraries required by the .NET runtime. They contain no package manager (`apt`), no shell (`bash`/(`sh`), and no root user. If an attacker breaches the application, there is no shell or package manager to exploit, drastically shrinking the attack surface.

## Watch out

- Copy .csproj files and run dotnet restore before copying source code to leverage Docker layer caching.
- Modern .NET container images default to port 8080 (non-root), not port 80.

## Remember

- Use multi-stage Dockerfiles to keep build tools out of production images.
- Leverage Alpine or Chiseled container base images for minimal attack surface.
- Modern .NET containers run as an unprivileged non-root user on port 8080.
