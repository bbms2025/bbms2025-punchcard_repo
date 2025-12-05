# Test Directory

This directory contains test utilities, helpers, and configuration for PunchCard.AI testing infrastructure.

## Structure

- `setup.ts` - Test environment setup and global configuration
- `testUtils.ts` - Common testing utilities and helpers for unit tests
- `propertyTestHelpers.ts` - Fast-check arbitraries and helpers for property-based testing
- `setup.test.ts` - Infrastructure verification tests

## Running Tests

```bash
# Run tests in watch mode
npm test

# Run tests once
npm run test:run

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage
```

## Test File Naming Convention

- Unit tests: `*.test.ts` or `*.test.tsx`
- Property-based tests: `*.test.ts` with "Property:" in describe block
- Place test files next to the source files they test

## Property-Based Testing

All property-based tests must:
- Run minimum 100 iterations (configured in `propertyTestConfig`)
- Include a comment tag: `// Feature: dynamic-punchcard-ai, Property {number}: {property_text}`
- Reference the design document property being validated

Example:
```typescript
// Feature: dynamic-punchcard-ai, Property 1: Challenge Uniqueness
describe('Property: Challenge Uniqueness', () => {
  it('generates unique challenges across multiple calls', async () => {
    await fc.assert(
      fc.asyncProperty(levelTypeArbitrary, async (level) => {
        // test implementation
      }),
      propertyTestConfig
    );
  });
});
```

## Test Utilities

### Unit Test Helpers

- `renderWithProviders()` - Render React components with providers
- `createMockApiResponse()` - Create mock API responses with optional delay
- `createMockApiError()` - Create mock API errors
- `waitFor()` - Wait for async operations

### Property Test Helpers

- `levelTypeArbitrary` - Generate random LevelType values
- `cardCategoryArbitrary` - Generate random CardCategory values
- `cardDataArbitrary` - Generate random card data
- `deckCardArbitrary` - Generate random deck cards
- `subjectArbitrary` - Generate random subjects
- `propertyTestConfig` - Standard configuration for property tests (100 runs)
