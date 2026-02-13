# Rate Limiting Guide - Spring Boot Backend

## Overview

Rate limiting protects your API from abuse and ensures fair usage across users. This guide covers implementing per-user rate limits using Resilience4j.

---

## Dependencies

Add to `pom.xml`:

```xml
<dependency>
    <groupId>io.github.resilience4j</groupId>
    <artifactId>resilience4j-spring-boot3</artifactId>
    <version>2.2.0</version>
</dependency>
<dependency>
    <groupId>io.github.resilience4j</groupId>
    <artifactId>resilience4j-ratelimiter</artifactId>
    <version>2.2.0</version>
</dependency>
```

---

## Configuration

### application.yml

```yaml
resilience4j:
  ratelimiter:
    instances:
      # For analysis endpoint (expensive operation)
      userAnalysis:
        limitForPeriod: 10          # requests allowed
        limitRefreshPeriod: 1m      # per time period
        timeoutDuration: 0s         # fail immediately if exceeded
      # General API calls
      generalApi:
        limitForPeriod: 100
        limitRefreshPeriod: 1m
        timeoutDuration: 0s
```

---

## Option 1: Per-User Rate Limiter Service

### UserRateLimiterService.java

```java
@Component
public class UserRateLimiterService {
    
    private final ConcurrentHashMap<String, RateLimiter> userLimiters = new ConcurrentHashMap<>();

    public RateLimiter getRateLimiterForUser(String userId) {
        return userLimiters.computeIfAbsent(userId, id -> {
            RateLimiterConfig config = RateLimiterConfig.custom()
                .limitForPeriod(10)
                .limitRefreshPeriod(Duration.ofMinutes(1))
                .timeoutDuration(Duration.ZERO)
                .build();
            return RateLimiter.of("user-" + id, config);
        });
    }

    public boolean tryAcquire(String userId) {
        return getRateLimiterForUser(userId).acquirePermission();
    }
}
```

### RateLimitFilter.java

```java
@Component
@Order(1)
public class RateLimitFilter extends OncePerRequestFilter {

    private final UserRateLimiterService rateLimiterService;
    private final JwtTokenProvider jwtTokenProvider;

    @Override
    protected void doFilterInternal(HttpServletRequest request, 
                                    HttpServletResponse response, 
                                    FilterChain filterChain) throws ServletException, IOException {
        
        String userId = extractUserId(request);
        
        if (userId != null && !rateLimiterService.tryAcquire(userId)) {
            response.setStatus(429);
            response.setContentType("application/json");
            response.getWriter().write(
                "{\"error\": \"Rate limit exceeded\", \"retryAfter\": 60}"
            );
            return;
        }
        
        filterChain.doFilter(request, response);
    }

    private String extractUserId(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            return jwtTokenProvider.getUserIdFromToken(token);
        }
        // Fallback to IP for unauthenticated requests
        return request.getRemoteAddr();
    }
    
    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        // Skip rate limiting for health checks
        return request.getRequestURI().equals("/actuator/health");
    }
}
```

---

## Option 2: Annotation-Based (Per Endpoint)

### Controller

```java
@RestController
@RequestMapping("/api/analysis")
public class AnalysisController {

    @PostMapping
    @RateLimiter(name = "userAnalysis", fallbackMethod = "rateLimitFallback")
    public ResponseEntity<PropertyAnalysisResponse> analyze(
            @RequestBody AnalysisRequest request) {
        // Analysis logic
    }

    public ResponseEntity<PropertyAnalysisResponse> rateLimitFallback(
            AnalysisRequest request, 
            RequestNotPermitted ex) {
        return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
            .body(null);
    }
}
```

---

## Option 3: Tiered Limits by Subscription

### TieredRateLimiterService.java

```java
@Service
public class TieredRateLimiterService {

    private final ConcurrentHashMap<String, RateLimiter> limiters = new ConcurrentHashMap<>();

    public boolean tryAcquire(User user) {
        String key = user.getId() + "-" + user.getPlan();
        
        RateLimiter limiter = limiters.computeIfAbsent(key, k -> {
            RateLimiterConfig config = createConfigForPlan(user.getPlan());
            return RateLimiter.of(k, config);
        });
        
        return limiter.acquirePermission();
    }
    
    private RateLimiterConfig createConfigForPlan(String plan) {
        return switch (plan) {
            case "ARCHITECT" -> RateLimiterConfig.custom()
                .limitForPeriod(100)      // Pro: 100/min
                .limitRefreshPeriod(Duration.ofMinutes(1))
                .timeoutDuration(Duration.ZERO)
                .build();
            case "SCOUT" -> RateLimiterConfig.custom()
                .limitForPeriod(10)       // Free: 10/min
                .limitRefreshPeriod(Duration.ofMinutes(1))
                .timeoutDuration(Duration.ZERO)
                .build();
            default -> RateLimiterConfig.ofDefaults();
        };
    }
}
```

### Rate Limits by Plan

| Plan | Requests/Minute | Analysis/Day |
|------|-----------------|--------------|
| Scout (Free) | 10 | 5 |
| Architect (Pro) | 100 | Unlimited |

---

## Frontend Handling

Update API client to handle 429 responses:

```typescript
// lib/api.ts
async function fetchWithRetry(url: string, options: RequestInit) {
  const response = await fetch(url, options);
  
  if (response.status === 429) {
    const retryAfter = response.headers.get('Retry-After') || '60';
    throw new RateLimitError(
      'Rate limit exceeded. Please wait before trying again.',
      parseInt(retryAfter)
    );
  }
  
  return response;
}

class RateLimitError extends Error {
  constructor(message: string, public retryAfter: number) {
    super(message);
  }
}
```

---

## Monitoring

Add metrics endpoint:

```java
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final RateLimiterRegistry registry;

    @GetMapping("/rate-limits")
    public Map<String, RateLimiterMetrics> getRateLimitMetrics() {
        return registry.getAllRateLimiters().stream()
            .collect(Collectors.toMap(
                RateLimiter::getName,
                rl -> new RateLimiterMetrics(
                    rl.getMetrics().getAvailablePermissions(),
                    rl.getMetrics().getNumberOfWaitingThreads()
                )
            ));
    }
}
```

---

## Summary

| Approach | Use Case |
|----------|----------|
| Filter-based | Global, all endpoints |
| Annotation-based | Specific expensive endpoints |
| Tiered service | Different limits per plan |

---

*Last updated: 2026-01-25*
