# Testing Patterns

**Analysis Date:** 2026-02-05

## Test Framework

**Runner:**
- Backend: JUnit 5 (Jupiter)
  - Configured via Maven in `pom.xml`
  - Spring Boot Test integration
- Frontend: Not yet implemented (no test runner or assertion library configured)

**Assertion Library:**
- Backend: AssertJ (`org.assertj.core.api.Assertions`)
  - Fluent assertion syntax: `assertThat(url).isEqualTo(...)`
  - Used in unit tests
- Frontend: Not configured

**Run Commands:**
```bash
# Backend: Maven
mvn test                     # Run all tests
mvn test -Dtest=GoogleMapsUrlServiceTest  # Run specific test class
mvn clean test              # Clean and test
mvn test -DfailIfNoTests=false  # Allow tests to pass if no tests found

# Frontend: Not configured
npm test                     # Not yet implemented
npm run test:watch         # Not yet implemented
```

## Test File Organization

**Location (Backend):**
- Test files co-located in parallel structure: `src/test/java/com/sree/homeradar/`
- Test class per service: `src/test/java/com/sree/homeradar/service/GoogleMapsUrlServiceTest.java`

**Location (Frontend):**
- No test files exist in project (`src/`)
- Only vendor/dependency test files present in `node_modules/`

**Naming:**
- Backend: `{ClassName}Test.java` suffix pattern
- Example: `GoogleMapsUrlServiceTest.java` tests `GoogleMapsUrlService.java`

**Structure:**
```
src/test/java/
├── com/sree/homeradar/
│   ├── service/
│   │   └── GoogleMapsUrlServiceTest.java
│   └── HomeRadarApplicationTests.java
```

## Test Structure

**Suite Organization (Backend):**
```java
@ExtendWith(MockitoExtension.class)
class GoogleMapsUrlServiceTest {

    private GoogleMapsUrlService service;

    @BeforeEach
    void setUp() {
        service = new GoogleMapsUrlService();
    }

    @Test
    void generateMapsUrl_ValidInputs_ReturnsFormattedUrl() {
        // Arrange: test data
        String url = service.generateMapsUrl("Starbucks", "ChIJN1t_tDeuEmsRUsoyG83frY4");

        // Assert: expectations
        assertThat(url).isEqualTo(
            "https://www.google.com/maps/search/?api=1&query=Starbucks&query_place_id=ChIJN1t_tDeuEmsRUsoyG83frY4"
        );
    }
}
```

**Patterns:**
- Setup: `@BeforeEach` method initializes test fixtures (no teardown needed for stateless services)
- Teardown: Not used (tests are independent)
- Assertion: AssertJ fluent API for readability
- Naming: `{methodName}_{condition}_{expectedResult}` pattern
  - Example: `generateMapsUrl_ValidInputs_ReturnsFormattedUrl`
  - Example: `generateMapsUrl_NullPlaceId_ReturnsNull`

## Mocking

**Framework (Backend):**
- Mockito (via Spring Boot Test Starter dependency)
- Extension: `@ExtendWith(MockitoExtension.class)`

**Patterns (Backend):**
```java
@ExtendWith(MockitoExtension.class)
class GoogleMapsUrlServiceTest {
    private GoogleMapsUrlService service;

    @BeforeEach
    void setUp() {
        service = new GoogleMapsUrlService();  // Real instance, no mocks needed
    }
}
```

**What to Mock:**
- External API clients (when testing service integration)
- Database repositories (when testing business logic)
- Configuration dependencies

**What NOT to Mock:**
- Pure business logic methods (test real behavior)
- Value objects and DTOs
- Data mappers/converters

**Current State:**
- Backend test `GoogleMapsUrlServiceTest.java` uses real service instance (no mocking)
- Tests focus on URL generation logic, not external dependencies
- Suitable for testing pure functions without side effects

## Fixtures and Factories

**Test Data (Backend):**
```java
@Test
void addMapsUrl_EnrichesAmenityResult() {
    AmenityResult amenity = AmenityResult.builder()
        .placeId("ChIJtest123")
        .name("Test Place")
        .build();

    service.addMapsUrl(amenity);

    assertThat(amenity.getGoogleMapsUrl()).isNotNull();
    assertThat(amenity.getGoogleMapsUrl()).contains("ChIJtest123");
}
```

**Location:**
- Fixtures inline in test methods (small datasets)
- Builder patterns for complex objects: `AmenityResult.builder()`
- No separate fixture files or factories yet

## Coverage

**Requirements:** Not enforced
- No code coverage tools configured (JaCoCo not in pom.xml)
- No coverage thresholds set

**View Coverage:**
```bash
# Not configured - would require adding JaCoCo plugin to pom.xml
mvn jacoco:report  # Not available yet
```

**Current State:**
- Only 2 test classes exist in backend
- Frontend has zero test coverage
- No coverage measurement infrastructure

## Test Types

**Unit Tests (Backend):**
- Scope: Single class/method testing
- Approach: Test pure functions with known inputs/outputs
- Example: `GoogleMapsUrlServiceTest` tests URL generation logic
- Libraries: JUnit 5, AssertJ
- No external dependencies mocked (tests are stateless)

**Unit Tests (Frontend):**
- Not implemented
- Would test components, hooks, utilities in isolation

**Integration Tests:**
- Not yet implemented
- Would test component interactions, API client + backend communication
- Approach would use Spring Boot `@SpringBootTest`, TestRestTemplate

**E2E Tests:**
- Not implemented
- Backend: Could use Spring Boot TestRestTemplate or MockMvc
- Frontend: Could use Playwright, Cypress, or Puppeteer

## Common Patterns

**Async Testing (Backend):**
```java
// JUnit 5 supports async testing but not currently used
// If needed for service integration tests:
@Test
void asyncTest() throws Exception {
    // Use CompletableFuture or virtual threads
}
```

**Error Testing (Backend):**
```java
@Test
void generateMapsUrl_NullPlaceId_ReturnsNull() {
    String url = service.generateMapsUrl("Test", null);
    assertThat(url).isNull();
}

@Test
void generateMapsUrl_BlankPlaceId_ReturnsNull() {
    String url = service.generateMapsUrl("Test", "   ");
    assertThat(url).isNull();
}
```

**Patterns:**
- Edge case coverage: null values, blank strings, boundary conditions
- Assertion style: Fluent API for clarity
- One assertion per test method (when possible)

## Test Dependencies

**Backend (pom.xml):**
```xml
<!-- Spring Boot Test -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-jpa-test</artifactId>
    <scope>test</scope>
</dependency>

<!-- Security Testing -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-security-test</artifactId>
    <scope>test</scope>
</dependency>

<!-- Validation Testing -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-validation-test</artifactId>
    <scope>test</scope>
</dependency>

<!-- Web MVC Testing -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-webmvc-test</artifactId>
    <scope>test</scope>
</dependency>
```

**Frontend:**
- No test dependencies installed
- Would need to add: `@testing-library/react`, `@testing-library/jest-dom`, Jest or Vitest

## Missing Test Infrastructure

**Backend Gaps:**
- No integration tests (no MockMvc or TestRestTemplate usage)
- No property-based tests (no QuickCheck/jqwik)
- No performance/load tests
- No code coverage measurement (JaCoCo)
- Limited to 2 unit test classes

**Frontend Gaps:**
- No test runner configured (Jest, Vitest, or Playwright missing)
- No component tests
- No hook tests
- No E2E tests
- No testing library imports

---

*Testing analysis: 2026-02-05*
