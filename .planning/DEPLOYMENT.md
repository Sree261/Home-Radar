# Home Radar - GCP Deployment Guide

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    GCP Free Tier Setup                       │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│   [Cloud Run - Frontend]     [Cloud Run - Backend]          │
│   homeradar-ui.run.app  ←→   homeradar-api.run.app          │
│   (Next.js)                   (Spring Boot)                  │
│                                    │                         │
│                                    ▼                         │
│                           [Neon PostgreSQL]                  │
│                           (Free tier - external)             │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Cost Summary

| Service | Free Tier Limits | Monthly Cost |
|---------|-----------------|--------------|
| Cloud Run (Frontend) | 2M requests, 360K GB-sec | $0 |
| Cloud Run (Backend) | 2M requests, 360K GB-sec | $0 |
| Neon PostgreSQL | 0.5GB storage, 1 project | $0 |
| **Total** | | **$0** |

---

## Prerequisites

1. GCP account with billing enabled (required even for free tier)
2. `gcloud` CLI installed and authenticated
3. Docker installed locally (optional, Cloud Run can build from source)

```bash
# Authenticate
gcloud auth login
gcloud config set project YOUR_PROJECT_ID

# Enable required APIs
gcloud services enable run.googleapis.com
gcloud services enable cloudbuild.googleapis.com
```

---

## Part 1: Backend (Spring Boot)

### 1.1 Create Dockerfile

Create `Dockerfile` in Spring Boot project root:

```dockerfile
# Build stage
FROM eclipse-temurin:21-jdk-alpine AS builder
WORKDIR /app
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN chmod +x mvnw && ./mvnw dependency:go-offline
COPY src ./src
RUN ./mvnw package -DskipTests

# Runtime stage
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=builder /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-Xmx384m", "-jar", "app.jar"]
```

### 1.2 Create application-prod.yml

```yaml
spring:
  datasource:
    url: ${DATABASE_URL}
    username: ${DATABASE_USER}
    password: ${DATABASE_PASSWORD}
    driver-class-name: org.postgresql.Driver
  jpa:
    hibernate:
      ddl-auto: validate
    show-sql: false

server:
  port: 8080
```

### 1.3 Deploy to Cloud Run

```bash
cd PropertyDetective  # Spring Boot project root

gcloud run deploy homeradar-api \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --memory 512Mi \
  --cpu 1 \
  --min-instances 0 \
  --max-instances 2 \
  --set-env-vars "SPRING_PROFILES_ACTIVE=prod" \
  --set-env-vars "DATABASE_URL=jdbc:postgresql://YOUR_NEON_HOST/neondb?sslmode=require" \
  --set-env-vars "DATABASE_USER=YOUR_USER" \
  --set-env-vars "DATABASE_PASSWORD=YOUR_PASSWORD"
```

**Note:** Save the deployed URL (e.g., `https://homeradar-api-xxxxx-uc.a.run.app`)

---

## Part 2: Frontend (Next.js)

### 2.1 Update next.config.ts

```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
};

export default nextConfig;
```

### 2.2 Create Dockerfile

Create `Dockerfile` in `Home Radar FE/homeradar-ui/`:

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .

# Set API URL at build time
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
```

### 2.3 Deploy to Cloud Run

```bash
cd "Home Radar FE/homeradar-ui"

gcloud run deploy homeradar-ui \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --memory 256Mi \
  --cpu 1 \
  --min-instances 0 \
  --max-instances 2 \
  --build-arg "NEXT_PUBLIC_API_URL=https://homeradar-api-xxxxx-uc.a.run.app"
```

---

## Part 3: Database (Neon PostgreSQL)

### 3.1 Setup

1. Sign up at [neon.tech](https://neon.tech) (free)
2. Create a new project
3. Copy connection details from dashboard

### 3.2 Connection String Format

```
postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require
```

### 3.3 Run Migrations

```bash
# Connect locally to run Flyway migrations
./mvnw flyway:migrate -Dflyway.url="jdbc:postgresql://HOST/DATABASE?sslmode=require" \
  -Dflyway.user=USER -Dflyway.password=PASSWORD
```

---

## Part 4: Environment Variables

### Backend (Cloud Run)
| Variable | Description |
|----------|-------------|
| `SPRING_PROFILES_ACTIVE` | Set to `prod` |
| `DATABASE_URL` | Neon PostgreSQL JDBC URL |
| `DATABASE_USER` | Neon username |
| `DATABASE_PASSWORD` | Neon password |
| `GOOGLE_MAPS_API_KEY` | Google Maps API key |

### Frontend (Cloud Run)
| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Backend Cloud Run URL |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Google Maps API key |

---

## Part 5: Custom Domain (Optional)

```bash
# Map custom domain
gcloud run domain-mappings create \
  --service homeradar-ui \
  --domain app.yourdomain.com \
  --region us-central1
```

Add DNS records as instructed by Cloud Run.

---

## Caveats & Tips

### Cold Starts
- Both services scale to zero → first request after idle takes 5-15 seconds
- Spring Boot is slower to cold start than Next.js
- Consider `--min-instances 1` if cold starts are problematic (not free)

### Memory Tuning
- Frontend: 256Mi is usually sufficient
- Backend: 512Mi minimum for Spring Boot; may need 768Mi-1Gi

### Monitoring
```bash
# View logs
gcloud run services logs read homeradar-api --region us-central1
gcloud run services logs read homeradar-ui --region us-central1

# View metrics
gcloud run services describe homeradar-api --region us-central1
```

---

## Quick Deploy Script

Create `deploy.sh`:

```bash
#!/bin/bash
set -e

PROJECT_ID="your-project-id"
REGION="us-central1"
API_URL="https://homeradar-api-xxxxx-uc.a.run.app"

echo "Deploying Backend..."
cd PropertyDetective
gcloud run deploy homeradar-api \
  --source . \
  --region $REGION \
  --allow-unauthenticated \
  --memory 512Mi \
  --min-instances 0 \
  --max-instances 2

echo "Deploying Frontend..."
cd "../Home Radar FE/homeradar-ui"
gcloud run deploy homeradar-ui \
  --source . \
  --region $REGION \
  --allow-unauthenticated \
  --memory 256Mi \
  --min-instances 0 \
  --max-instances 2 \
  --build-arg "NEXT_PUBLIC_API_URL=$API_URL"

echo "Deployment complete!"
```

---

*Last updated: 2026-01-25*
