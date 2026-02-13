# Docker Guide for HomeRadar

## Table of Contents
1. [The Problem Docker Solves](#the-problem-docker-solves)
2. [What is Docker?](#what-is-docker)
3. [Key Concepts](#key-concepts)
4. [Dockerfile Explained](#dockerfile-explained)
5. [Docker Compose Explained](#docker-compose-explained)
6. [Dockerfile vs Docker Compose](#dockerfile-vs-docker-compose)
7. [HomeRadar Docker Setup](#homeradar-docker-setup)
8. [Common Commands](#common-commands)
9. [Development Workflow](#development-workflow)

---

## The Problem Docker Solves

### The Classic Problem: "It Works on My Machine"

```
Developer A: "The app works perfectly on my laptop!"
Developer B: "It crashes on mine..."
DevOps: "It doesn't work in production either..."

Why?
- Different Java versions (Developer A has Java 21, Developer B has Java 17)
- Different OS (Windows vs Mac vs Linux)
- Different PostgreSQL versions
- Missing environment variables
- Different library versions
```

### The Solution: Containers

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         WITHOUT DOCKER                                       │
└─────────────────────────────────────────────────────────────────────────────┘

  Developer A's Machine          Developer B's Machine          Production Server
  ┌─────────────────────┐       ┌─────────────────────┐       ┌─────────────────────┐
  │ Windows 11          │       │ macOS Sonoma        │       │ Ubuntu 22.04        │
  │ Java 21             │       │ Java 17             │       │ Java 11             │
  │ PostgreSQL 16       │       │ PostgreSQL 14       │       │ PostgreSQL 15       │
  │ Node 20             │       │ Node 18             │       │ Node 16             │
  └─────────────────────┘       └─────────────────────┘       └─────────────────────┘
         App works ✅                 App crashes ❌              App crashes ❌


┌─────────────────────────────────────────────────────────────────────────────┐
│                          WITH DOCKER                                         │
└─────────────────────────────────────────────────────────────────────────────┘

  Developer A's Machine          Developer B's Machine          Production Server
  ┌─────────────────────┐       ┌─────────────────────┐       ┌─────────────────────┐
  │ ┌─────────────────┐ │       │ ┌─────────────────┐ │       │ ┌─────────────────┐ │
  │ │ Docker Container│ │       │ │ Docker Container│ │       │ │ Docker Container│ │
  │ │ ─────────────── │ │       │ │ ─────────────── │ │       │ │ ─────────────── │ │
  │ │ Alpine Linux    │ │       │ │ Alpine Linux    │ │       │ │ Alpine Linux    │ │
  │ │ Java 21         │ │       │ │ Java 21         │ │       │ │ Java 21         │ │
  │ │ PostgreSQL 16   │ │       │ │ PostgreSQL 16   │ │       │ │ PostgreSQL 16   │ │
  │ │ (identical!)    │ │       │ │ (identical!)    │ │       │ │ (identical!)    │ │
  │ └─────────────────┘ │       │ └─────────────────┘ │       │ └─────────────────┘ │
  └─────────────────────┘       └─────────────────────┘       └─────────────────────┘
         App works ✅                 App works ✅              App works ✅
```

---

## What is Docker?

Docker is a platform that packages your application and ALL its dependencies into a standardized unit called a **container**.

### Container vs Virtual Machine

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    VIRTUAL MACHINE vs CONTAINER                              │
└─────────────────────────────────────────────────────────────────────────────┘

        Virtual Machines                          Containers
   ┌─────────┬─────────┬─────────┐        ┌─────────┬─────────┬─────────┐
   │  App A  │  App B  │  App C  │        │  App A  │  App B  │  App C  │
   ├─────────┼─────────┼─────────┤        ├─────────┴─────────┴─────────┤
   │ Guest OS│ Guest OS│ Guest OS│        │       Docker Engine         │
   │ (Ubuntu)│ (CentOS)│ (Debian)│        │    (shared OS kernel)       │
   ├─────────┴─────────┴─────────┤        ├───────────────────────────────┤
   │        Hypervisor           │        │         Host OS               │
   ├─────────────────────────────┤        ├───────────────────────────────┤
   │         Host OS             │        │        Hardware               │
   ├─────────────────────────────┤        └───────────────────────────────┘
   │        Hardware             │
   └─────────────────────────────┘

   Each VM: 1-2 GB+                       Each Container: 10-100 MB
   Boot time: Minutes                     Boot time: Seconds
   Heavy, slow                            Lightweight, fast
```

**Containers share the host OS kernel** → Much lighter and faster than VMs.

---

## Key Concepts

### 1. Image
A **blueprint** or **template** for creating containers. Read-only.

```
Think of it like:
- Image = Recipe (instructions to make a cake)
- Container = Cake (the actual running thing)

You can create many containers from one image.
```

### 2. Container
A **running instance** of an image. It's isolated and has its own:
- Filesystem
- Network
- Process space

### 3. Dockerfile
A **text file with instructions** to build an image.

### 4. Docker Compose
A **tool to define and run multi-container** applications (e.g., app + database).

### 5. Registry
A **storage for images** (like GitHub for code).
- Docker Hub (public)
- AWS ECR, Google GCR (private)

---

## Dockerfile Explained

A Dockerfile is a recipe that tells Docker how to build your image.

### Basic Structure

```dockerfile
# Start from a base image
FROM base-image

# Set working directory
WORKDIR /app

# Copy files
COPY source destination

# Run commands (during build)
RUN command

# Expose port
EXPOSE 8080

# Command to run (when container starts)
CMD ["executable", "arg1", "arg2"]
```

### HomeRadar Dockerfile - Line by Line

```dockerfile
# ============================================
# STAGE 1: BUILD
# ============================================
FROM maven:3.9-eclipse-temurin-21 AS build
# ↑ Start with an image that has Maven + Java 21
# "AS build" names this stage for reference later

WORKDIR /app
# ↑ All following commands run in /app directory

COPY pom.xml .
COPY src ./src
# ↑ Copy project files into the container

RUN mvn clean package -DskipTests
# ↑ Build the JAR file (runs during image build, not container start)


# ============================================
# STAGE 2: RUN
# ============================================
FROM eclipse-temurin:21-jre-alpine
# ↑ Start fresh with a smaller image (JRE only, not full JDK)
# Alpine Linux = tiny (~5MB base)

WORKDIR /app

# Create non-root user for security
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
# ↑ Security best practice: don't run as root

# Copy jar from build stage
COPY --from=build /app/target/*.jar app.jar
# ↑ Copy ONLY the JAR from stage 1 (not Maven, not source code)

# Change ownership
RUN chown -R appuser:appgroup /app
USER appuser
# ↑ Switch to non-root user

EXPOSE 8080
# ↑ Document that container listens on 8080 (doesn't actually open port)

HEALTHCHECK --interval=30s --timeout=3s --start-period=60s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost:8080/actuator/health || exit 1
# ↑ Docker will check if app is healthy every 30 seconds

ENTRYPOINT ["java", "-jar", "app.jar"]
# ↑ Command to run when container starts
```

### Multi-Stage Build Benefits

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        MULTI-STAGE BUILD                                     │
└─────────────────────────────────────────────────────────────────────────────┘

Stage 1: BUILD                              Stage 2: RUN
┌─────────────────────────────┐            ┌─────────────────────────────┐
│ maven:3.9-eclipse-temurin-21│            │ eclipse-temurin:21-jre-alpine│
│ ─────────────────────────── │            │ ───────────────────────────  │
│ • Full JDK (400MB+)         │            │ • JRE only (100MB)           │
│ • Maven (200MB+)            │            │ • No Maven                   │
│ • Source code               │  ──JAR──► │ • No source code             │
│ • Dependencies              │   only    │ • Just the JAR               │
│ ─────────────────────────── │            │ ───────────────────────────  │
│ Total: ~800MB               │            │ Total: ~150MB                │
└─────────────────────────────┘            └─────────────────────────────┘
        Discarded!                                Final Image!
```

Without multi-stage: ~800MB image
With multi-stage: ~150MB image

---

## Docker Compose Explained

Docker Compose lets you define **multiple containers** that work together.

### The Problem

Your app needs:
1. Spring Boot application (Java)
2. PostgreSQL database

Without Docker Compose:
```bash
# Terminal 1: Start database
docker run --name db -e POSTGRES_PASSWORD=secret -p 5432:5432 postgres:16

# Terminal 2: Build app
docker build -t myapp .

# Terminal 3: Start app (with correct network settings to connect to db)
docker run --name app -p 8080:8080 --link db:db -e DB_HOST=db myapp
```

With Docker Compose:
```bash
docker-compose up
# That's it! Both services start, connected, configured.
```

### docker-compose.yml Structure

```yaml
version: '3.8'           # Compose file version

services:                # Define your containers
  service-name:          # Name of first service
    image: or build:     # Use existing image OR build from Dockerfile
    ports:               # Port mapping host:container
    environment:         # Environment variables
    depends_on:          # Start order
    volumes:             # Persistent storage
    networks:            # Network configuration

networks:                # Define networks
  network-name:

volumes:                 # Define persistent volumes
  volume-name:
```

### HomeRadar docker-compose.yml - Line by Line

```yaml
version: '3.8'

services:
  # ============================================
  # SERVICE 1: Our Spring Boot Application
  # ============================================
  app:
    build: .
    # ↑ Build image from Dockerfile in current directory

    container_name: homeradar-app
    # ↑ Give container a nice name (instead of random)

    ports:
      - "8080:8080"
    # ↑ Map host port 8080 to container port 8080
    # Access via http://localhost:8080

    environment:
      - SPRING_PROFILES_ACTIVE=prod
      - DB_HOST=db              # "db" = service name below
      - DB_PORT=5432
      - DB_NAME=homeradar
      - DB_USERNAME=postgres
      - DB_PASSWORD=postgres
      - JWT_SECRET=${JWT_SECRET:-default-secret}
      - GOOGLE_MAPS_API_KEY=${GOOGLE_MAPS_API_KEY}
    # ↑ Environment variables passed to container
    # ${VAR:-default} = use $VAR from .env, or "default" if not set

    depends_on:
      db:
        condition: service_healthy
    # ↑ Wait for 'db' service to be healthy before starting

    networks:
      - homeradar-network
    # ↑ Connect to our custom network

  # ============================================
  # SERVICE 2: PostgreSQL Database
  # ============================================
  db:
    image: postgres:16-alpine
    # ↑ Use official PostgreSQL image from Docker Hub

    container_name: homeradar-db

    environment:
      - POSTGRES_DB=homeradar       # Create this database
      - POSTGRES_USER=postgres      # Username
      - POSTGRES_PASSWORD=postgres  # Password

    ports:
      - "5432:5432"
    # ↑ Expose PostgreSQL port (optional, useful for debugging)

    volumes:
      - postgres_data:/var/lib/postgresql/data
    # ↑ Persist data! Without this, data is lost when container stops

    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5
    # ↑ How Docker checks if PostgreSQL is ready

    networks:
      - homeradar-network

# ============================================
# NETWORKS
# ============================================
networks:
  homeradar-network:
    driver: bridge
# ↑ Custom network so containers can communicate by name
# "app" can connect to "db" using hostname "db"

# ============================================
# VOLUMES
# ============================================
volumes:
  postgres_data:
# ↑ Named volume for database persistence
# Data survives container restarts/removals
```

### How Containers Communicate

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                      DOCKER NETWORK: homeradar-network                       │
│                                                                              │
│   ┌─────────────────────┐              ┌─────────────────────┐              │
│   │    homeradar-app    │              │    homeradar-db     │              │
│   │    ─────────────    │              │    ────────────     │              │
│   │                     │              │                     │              │
│   │  Spring Boot App    │───DB_HOST───►│    PostgreSQL       │              │
│   │                     │   = "db"     │                     │              │
│   │  Port: 8080         │              │    Port: 5432       │              │
│   └──────────┬──────────┘              └──────────┬──────────┘              │
│              │                                    │                          │
└──────────────┼────────────────────────────────────┼──────────────────────────┘
               │                                    │
               ▼                                    ▼
         localhost:8080                       localhost:5432
         (your browser)                       (DB tools like pgAdmin)
```

Inside the Docker network:
- App connects to database using hostname `db` (the service name)
- No need for IP addresses!

---

## Dockerfile vs Docker Compose

| Aspect | Dockerfile | Docker Compose |
|--------|------------|----------------|
| **Purpose** | Build ONE image | Run MULTIPLE containers |
| **File** | `Dockerfile` | `docker-compose.yml` |
| **Defines** | How to create an image | How to run services together |
| **Contains** | Build instructions | Service configuration |
| **Output** | Docker image | Running containers |
| **Use when** | Packaging your app | Running your app + dependencies |

### How They Work Together

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     DOCKERFILE + DOCKER COMPOSE RELATIONSHIP                 │
└─────────────────────────────────────────────────────────────────────────────┘

                    Dockerfile                    docker-compose.yml
                        │                                 │
                        │ docker build                    │ docker-compose up
                        ▼                                 ▼
                 ┌─────────────┐                  ┌─────────────────────┐
                 │   IMAGE     │ ◄─── build: . ───│   app:              │
                 │ homeradar   │                  │     build: .        │
                 └─────────────┘                  │     ports: 8080     │
                        │                         │                     │
                        │ docker run              │   db:               │
                        ▼                         │     image: postgres │
                 ┌─────────────┐                  └─────────────────────┘
                 │  CONTAINER  │                           │
                 │  (running)  │                           │ creates
                 └─────────────┘                           ▼
                                                  ┌─────────────────────┐
                                                  │  app container      │
                                                  │  db container       │
                                                  │  network            │
                                                  │  volumes            │
                                                  └─────────────────────┘
```

1. **Dockerfile** creates an IMAGE (blueprint)
2. **Docker Compose** uses that image (or builds it) and runs CONTAINERS

---

## HomeRadar Docker Setup

### File Overview

```
Home Radar/
├── Dockerfile              # How to build our app image
├── docker-compose.yml      # How to run app + database
├── .env.example            # Template for environment variables
└── .env                    # Your actual secrets (git-ignored)
```

### Quick Start Commands

```bash
# 1. Copy environment template
cp .env.example .env

# 2. Edit .env with your values
nano .env   # or use any editor

# 3. Start everything
docker-compose up --build

# 4. Stop everything
docker-compose down

# 5. Stop and remove all data (fresh start)
docker-compose down -v
```

### Development vs Production

**For Development (run DB in Docker, app in IDE):**
```bash
# Start only the database
docker-compose up db

# Run app from IntelliJ with profile: local
# App connects to localhost:5432
```

**For Production-like Testing:**
```bash
# Start everything
docker-compose up --build

# Both app and DB run in containers
# Access app at http://localhost:8080
```

---

## Common Commands

### Docker Commands

```bash
# Build image from Dockerfile
docker build -t image-name .

# List images
docker images

# Run container from image
docker run -p 8080:8080 image-name

# List running containers
docker ps

# List all containers (including stopped)
docker ps -a

# Stop container
docker stop container-name

# Remove container
docker rm container-name

# Remove image
docker rmi image-name

# View container logs
docker logs container-name

# Execute command in running container
docker exec -it container-name bash

# Remove all stopped containers
docker container prune

# Remove all unused images
docker image prune
```

### Docker Compose Commands

```bash
# Start all services
docker-compose up

# Start in background (detached)
docker-compose up -d

# Start and rebuild images
docker-compose up --build

# Start specific service
docker-compose up db

# Stop all services
docker-compose down

# Stop and remove volumes (database data!)
docker-compose down -v

# View logs
docker-compose logs

# View logs for specific service
docker-compose logs app

# Follow logs (live)
docker-compose logs -f

# List running services
docker-compose ps

# Execute command in service
docker-compose exec app bash

# Restart a service
docker-compose restart app
```

---

## Development Workflow

### Workflow 1: Full Docker (Production-like)

```
┌─────────────────────────────────────────────────────────────────┐
│ You make code changes                                           │
│           │                                                     │
│           ▼                                                     │
│ docker-compose up --build                                       │
│           │                                                     │
│           ├── Rebuilds app image (compiles Java)                │
│           ├── Starts/restarts app container                     │
│           └── Database container stays running                  │
│           │                                                     │
│           ▼                                                     │
│ Test at http://localhost:8080                                   │
└─────────────────────────────────────────────────────────────────┘

Pros: Matches production exactly
Cons: Slow rebuild cycle (must recompile JAR each time)
```

### Workflow 2: Hybrid (Recommended for Development)

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│   Docker                              Your Machine              │
│   ┌─────────────────┐                ┌─────────────────┐        │
│   │                 │                │                 │        │
│   │   PostgreSQL    │◄───connects────│   Spring Boot   │        │
│   │   (container)   │    to DB       │   (IntelliJ)    │        │
│   │                 │                │                 │        │
│   └─────────────────┘                └─────────────────┘        │
│                                                                 │
│   docker-compose up db               Run/Debug in IDE           │
│                                      Profile: local             │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

Pros: Fast reload (IDE hot-swap), easy debugging
Cons: Slightly different from production
```

**Steps for Hybrid workflow:**
```bash
# Terminal 1: Start database
docker-compose up db

# IntelliJ: Run HomeRadarApplication
# Set environment variable: SPRING_PROFILES_ACTIVE=local
# Or add to Run Configuration -> Environment variables
```

---

## Troubleshooting

### Common Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| "Port 5432 already in use" | PostgreSQL running on host | Stop local PostgreSQL or change port in docker-compose |
| "Connection refused" to database | App starts before DB is ready | Use `depends_on` with healthcheck |
| "Image not found" | Image not built | Run `docker-compose build` first |
| Changes not reflected | Old image cached | Run `docker-compose up --build` |
| Out of disk space | Old images/containers | Run `docker system prune` |

### Useful Debug Commands

```bash
# Check if containers are running
docker-compose ps

# Check container logs for errors
docker-compose logs app

# Get inside container to debug
docker-compose exec app sh

# Check database is accessible
docker-compose exec db psql -U postgres -d homeradar

# Check environment variables in container
docker-compose exec app env

# Check container resource usage
docker stats
```

---

## Summary

| Concept | What it is | When to use |
|---------|------------|-------------|
| **Docker** | Container platform | Always for consistent environments |
| **Image** | Blueprint/template | Built from Dockerfile |
| **Container** | Running instance | Created from image |
| **Dockerfile** | Build instructions | When packaging your app |
| **Docker Compose** | Multi-container orchestration | When app needs multiple services |
| **Volume** | Persistent storage | For database data |
| **Network** | Container communication | Automatically created by Compose |

---

## Next Steps

1. Install Docker Desktop: https://www.docker.com/products/docker-desktop
2. Run `docker-compose up db` to start PostgreSQL
3. Run the app from IntelliJ with `local` profile
4. When ready for production testing: `docker-compose up --build`
