# Testing Guide for PunchCard.AI

This document describes the testing infrastructure and practices for the PunchCard.AI project.

## Testing Framework

- **Unit Testing**: Vitest
- **Property-Based Testing**: fast-check
- **React Testing**: @testing-library/react
- **Coverage**: @vitest/coverage-v8

## Running Tests

```bash
# Run tests in watch mode (interactive)
npm test

# Run tests once (CI/CD)
npm run test:run

# Run tests with UI dashboard
npm run test:ui

# Run tests with coverage report
npm run test:coverage
```

## Test Structure

```
project-root/
├── test/
│   ├── setup.ts                    # Global test setup
│   ├── testUtils.ts                # Unit test helpers
│   ├── propertyTestHelpers.ts      # Property test arbitraries
│   ├── setup.test.ts               # Infrastructure tests
│   └── README.md                   # Test documentation
├── services/
│   ├── serviceName.ts              # Service implementation
│   └── serviceName.test.ts         # Service tests
└── components/
    ├── ComponentName.tsx           # Component implementation
    └── ComponentName.test.tsx      # Component tests
```

## Writing Unit Tests

Place test files next to the source files they test with `.test.ts` or `.test.tsx` extension.

```typescript
import { describe, it, expect } from 'vitest';
import { myFunction } from './myModule';

describe('MyModule', () => {
  it('should do something specific', () => {
    const result = myFunction(input);
    expect(result).toBe(expected);
  });
});
```

## Writing Property-Based Tests

Property tests verify universal properties across many randomly generated inputs.

**Requirements**:
1. Run minimum 100 iterations (use `propertyTestConfig`)
2. Include feature tag comment
3. Reference design document property

```typescript
import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { propertyTestConfig, levelTypeArbitrary } from '../test/propertyTestHelpers';

// Feature: dynamic-punchcard-ai, Property 1: Challenge Uniqueness
describe('Property: Challenge Uniqueness', () => {
  it('generates unique challenges across multiple calls', async () => {
    await fc.assert(
      fc.asyncProperty(levelTypeArbitrary, async (level) => {
        const challenge1 = await generateChallenge(level);
        const challenge2 = await generateChallenge(level);
        return challenge1.id !== challenge2.id;
      }),
      propertyTestConfig // Ensures 100 runs
    );
  });
});
```

## Available Test Helpers

### Unit Test Utilities (`test/testUtils.ts`)

- `renderWithProviders(ui, options)` - Render React components
- `createMockApiResponse(data, delay)` - Mock successful API calls
- `createMockApiError(message, delay)` - Mock API errors
- `waitFor(ms)` - Wait for async operations

### Property Test Arbitraries (`test/propertyTestHelpers.ts`)

- `levelTypeArbitrary` - Random educational levels
- `cardCategoryArbitrary` - Random card categories
- `cardDataArbitrary` - Random card data objects
- `deckCardArbitrary` - Random deck cards
- `subjectArbitrary` - Random subject objects
- `challengeObjectivesArbitrary` - Random challenge objectives
- `propertyTestConfig` - Standard config (100 runs, verbose)

## Test Coverage

Generate coverage reports with:

```bash
npm run test:coverage
```

Coverage reports are generated in the `coverage/` directory and excluded from git.

## Best Practices

1. **Test Naming**: Use descriptive test names that explain what is being tested
2. **Test Organization**: Group related tests in `describe` blocks
3. **Test Independence**: Each test should be independent and not rely on others
4. **Mock External Dependencies**: Mock API calls and external services
5. **Property Tests**: Use for testing universal properties across many inputs
6. **Unit Tests**: Use for specific examples and edge cases
7. **Async Tests**: Always use `async/await` for asynchronous operations

## Continuous Integration

Tests run automatically on:
- File save (via Kiro agent hooks - to be configured in Task 13)
- Pre-commit (future enhancement)
- CI/CD pipeline (future enhancement)

## Troubleshooting

### Tests not running
- Ensure all dependencies are installed: `npm install`
- Check that test files match pattern: `**/*.{test,spec}.{ts,tsx}`

### Import errors
- Verify `tsconfig.json` includes test files
- Check path aliases in `vite.config.ts`

### Coverage not generating
- Ensure `@vitest/coverage-v8` is installed
- Check coverage configuration in `vite.config.ts`

## References

- [Vitest Documentation](https://vitest.dev/)
- [fast-check Documentation](https://fast-check.dev/)
- [Testing Library Documentation](https://testing-library.com/)
- Design Document: `.kiro/specs/dynamic-punchcard-ai/design.md`
