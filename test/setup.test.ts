import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { propertyTestConfig } from './propertyTestHelpers';

/**
 * Basic tests to verify testing infrastructure is working
 */
describe('Testing Infrastructure', () => {
  it('should run basic unit tests', () => {
    expect(true).toBe(true);
  });

  it('should support async tests', async () => {
    const result = await Promise.resolve(42);
    expect(result).toBe(42);
  });

  it('should run property-based tests with fast-check', () => {
    fc.assert(
      fc.property(fc.integer(), (n) => {
        return n + 0 === n;
      }),
      propertyTestConfig
    );
  });

  it('should run async property-based tests', async () => {
    await fc.assert(
      fc.asyncProperty(fc.integer(), async (n) => {
        const result = await Promise.resolve(n * 2);
        return result === n + n;
      }),
      propertyTestConfig
    );
  });
});
