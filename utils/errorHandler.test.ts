/**
 * Property-Based Tests for Error Handler
 * Feature: dynamic-punchcard-ai, Property 11: Error Recovery
 * Validates: Requirements 10.3
 */

import { describe, it, expect, vi } from 'vitest';
import fc from 'fast-check';
import {
  retryWithBackoff,
  handleError,
  handleAIError,
  handleExecutionError,
  handleValidationError,
  handleEmptyDeckError,
  handleInvalidCardError,
  handleTimeoutError,
  handleInvalidSubjectError,
  withGracefulDegradation,
  safeAsync,
  ErrorType
} from './errorHandler';

describe('Property: Error Recovery', () => {
  /**
   * Feature: dynamic-punchcard-ai, Property 11: Error Recovery
   * For any API failure (Gemini or MCP), the system should return a user-friendly 
   * error message and maintain application state without crashing
   */
  it('should return user-friendly error messages for all error types', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(
          ErrorType.AI_SERVICE,
          ErrorType.EXECUTION,
          ErrorType.VALIDATION,
          ErrorType.STATE_MANAGEMENT,
          ErrorType.NETWORK,
          ErrorType.TIMEOUT,
          ErrorType.UNKNOWN
        ),
        fc.string({ minLength: 1, maxLength: 50 }),
        fc.string({ minLength: 1, maxLength: 100 }),
        (errorType, operation, errorMessage) => {
          // Create an error with a message that will be classified as the given type
          const errorMessages: Record<ErrorType, string> = {
            [ErrorType.AI_SERVICE]: `API error: ${errorMessage}`,
            [ErrorType.EXECUTION]: `Execution failed: ${errorMessage}`,
            [ErrorType.VALIDATION]: `Validation error: ${errorMessage}`,
            [ErrorType.STATE_MANAGEMENT]: `Storage quota exceeded: ${errorMessage}`,
            [ErrorType.NETWORK]: `Network error: ${errorMessage}`,
            [ErrorType.TIMEOUT]: `Timeout: ${errorMessage}`,
            [ErrorType.UNKNOWN]: errorMessage
          };

          const error = new Error(errorMessages[errorType]);
          const result = handleError(error, operation);

          // Property: Error handler should always return a structured error result
          expect(result.success).toBe(false);
          expect(result.error).toBeTruthy();
          expect(result.userMessage).toBeTruthy();
          expect(typeof result.canRetry).toBe('boolean');
          expect(Array.isArray(result.suggestions)).toBe(true);
          expect(result.suggestions.length).toBeGreaterThan(0);

          // Property: User message should be different from technical error message
          // (more user-friendly)
          expect(result.userMessage).not.toBe(result.error);

          // Property: All suggestions should be non-empty strings
          result.suggestions.forEach(suggestion => {
            expect(typeof suggestion).toBe('string');
            expect(suggestion.length).toBeGreaterThan(0);
          });

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle retry logic with exponential backoff without crashing', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 1, max: 3 }),
        fc.integer({ min: 10, max: 50 }),
        async (maxAttempts, initialDelay) => {
          let attemptCount = 0;

          // Function that fails a certain number of times then succeeds
          const failThenSucceed = async () => {
            attemptCount++;
            if (attemptCount < maxAttempts) {
              throw new Error(`Attempt ${attemptCount} failed`);
            }
            return 'success';
          };

          try {
            const result = await retryWithBackoff(failThenSucceed, {
              maxAttempts,
              initialDelayMs: initialDelay,
              maxDelayMs: initialDelay * 10,
              backoffMultiplier: 2
            });

            // Property: If function eventually succeeds, retry should return the result
            expect(result).toBe('success');
            expect(attemptCount).toBe(maxAttempts);
            return true;
          } catch (error) {
            // Property: If all retries fail, should throw the last error
            expect(attemptCount).toBe(maxAttempts);
            expect(error).toBeInstanceOf(Error);
            return true;
          }
        }
      ),
      { numRuns: 20 } // Fewer runs since this involves delays
    );
  }, 10000); // Increase timeout to 10 seconds

  it('should gracefully degrade when operations fail', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string(),
        fc.boolean(),
        async (fallbackValue, shouldFail) => {
          const operation = async () => {
            if (shouldFail) {
              throw new Error('Operation failed');
            }
            return 'success';
          };

          const result = await withGracefulDegradation(
            operation,
            fallbackValue,
            'test operation'
          );

          // Property: Should return fallback on failure, actual result on success
          if (shouldFail) {
            expect(result).toBe(fallbackValue);
          } else {
            expect(result).toBe('success');
          }

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should wrap async operations safely without crashing', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1, maxLength: 50 }),
        fc.boolean(),
        fc.oneof(
          fc.constant('success'),
          fc.integer(),
          fc.record({ data: fc.string() })
        ),
        async (operationName, shouldFail, successValue) => {
          const operation = async () => {
            if (shouldFail) {
              throw new Error('Operation failed');
            }
            return successValue;
          };

          const result = await safeAsync(operation, operationName);

          // Property: safeAsync should always return a result, never throw
          expect(result).toBeDefined();

          if (shouldFail) {
            // Property: On failure, should return error result
            expect(result.success).toBe(false);
            if (!result.success) {
              expect(result.error).toBeTruthy();
              expect(result.userMessage).toBeTruthy();
              expect(Array.isArray(result.suggestions)).toBe(true);
            }
          } else {
            // Property: On success, should return data
            expect(result.success).toBe(true);
            if (result.success) {
              expect(result.data).toEqual(successValue);
            }
          }

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle AI errors consistently', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1, maxLength: 50 }),
        fc.string({ minLength: 1, maxLength: 100 }),
        async (context, errorMessage) => {
          const error = new Error(errorMessage);
          const result = await handleAIError(error, context);

          // Property: AI errors should always be retryable
          expect(result.success).toBe(false);
          expect(result.canRetry).toBe(true);
          expect(result.userMessage).toBeTruthy();
          expect(result.suggestions.length).toBeGreaterThan(0);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle execution errors consistently', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 200 }),
        fc.string({ minLength: 1, maxLength: 500 }),
        (errorMessage, code) => {
          const result = handleExecutionError(errorMessage, code);

          // Property: Execution errors should not be retryable (user needs to fix code)
          expect(result.success).toBe(false);
          expect(result.canRetry).toBe(false);
          expect(result.error).toBe(errorMessage);
          expect(result.userMessage).toBeTruthy();
          expect(result.suggestions.length).toBeGreaterThan(0);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle validation errors consistently', () => {
    fc.assert(
      fc.property(
        fc.array(fc.string({ minLength: 1, maxLength: 50 }), { minLength: 1, maxLength: 5 }),
        (issues) => {
          const result = handleValidationError(issues);

          // Property: Validation errors should not be retryable
          expect(result.success).toBe(false);
          expect(result.canRetry).toBe(false);
          expect(result.error).toContain(issues[0]);
          expect(result.userMessage).toBeTruthy();
          expect(result.suggestions.length).toBeGreaterThan(0);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle empty deck errors consistently', () => {
    const result = handleEmptyDeckError();

    // Property: Empty deck errors should have specific guidance
    expect(result.success).toBe(false);
    expect(result.canRetry).toBe(false);
    expect(result.error).toContain('empty');
    expect(result.userMessage).toBeTruthy();
    expect(result.suggestions.length).toBeGreaterThan(0);
    expect(result.suggestions.some(s => s.toLowerCase().includes('card'))).toBe(true);
  });

  it('should handle invalid card errors consistently', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 50 }),
        (cardId) => {
          const result = handleInvalidCardError(cardId);

          // Property: Invalid card errors should reference the card ID
          expect(result.success).toBe(false);
          expect(result.canRetry).toBe(false);
          expect(result.error).toContain(cardId);
          expect(result.userMessage).toBeTruthy();
          expect(result.suggestions.length).toBeGreaterThan(0);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle timeout errors consistently', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 50 }),
        (operation) => {
          const result = handleTimeoutError(operation);

          // Property: Timeout errors should be retryable
          expect(result.success).toBe(false);
          expect(result.canRetry).toBe(true);
          expect(result.error.toLowerCase()).toContain('timeout');
          expect(result.userMessage).toContain(operation);
          expect(result.suggestions.length).toBeGreaterThan(0);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle invalid subject errors consistently', () => {
    fc.assert(
      fc.property(
        fc.option(fc.string({ minLength: 1, maxLength: 100 }), { nil: undefined }),
        (reason) => {
          const result = handleInvalidSubjectError(reason);

          // Property: Invalid subject errors should not be retryable
          expect(result.success).toBe(false);
          expect(result.canRetry).toBe(false);
          expect(result.userMessage).toBeTruthy();
          expect(result.suggestions.length).toBeGreaterThan(0);

          if (reason) {
            expect(result.error).toBe(reason);
          }

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should never crash when handling any error', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 0, maxLength: 200 }),
        fc.string({ minLength: 0, maxLength: 100 }),
        (errorMessage, operation) => {
          // Property: Error handler should never throw, even with edge case inputs
          const error = new Error(errorMessage);
          
          let result;
          expect(() => {
            result = handleError(error, operation);
          }).not.toThrow();

          // Property: Should always return a valid error result structure
          expect(result).toBeDefined();
          expect(result.success).toBe(false);
          expect(typeof result.error).toBe('string');
          expect(typeof result.userMessage).toBe('string');
          expect(typeof result.canRetry).toBe('boolean');
          expect(Array.isArray(result.suggestions)).toBe(true);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Unit tests for specific error scenarios
describe('Error Handler Unit Tests', () => {
  it('should classify AI service errors correctly', () => {
    const errors = [
      new Error('API rate limit exceeded'),
      new Error('Gemini service unavailable'),
      new Error('AI service timeout')
    ];

    errors.forEach(error => {
      const result = handleError(error, 'test');
      expect(result.canRetry).toBe(true);
    });
  });

  it('should classify network errors correctly', () => {
    const errors = [
      new Error('Network connection failed'),
      new Error('Fetch error'),
      new Error('Connection timeout')
    ];

    errors.forEach(error => {
      const result = handleError(error, 'test');
      expect(result.canRetry).toBe(true);
    });
  });

  it('should classify validation errors correctly', () => {
    const errors = [
      new Error('Validation failed'),
      new Error('Invalid input provided')
    ];

    errors.forEach(error => {
      const result = handleError(error, 'test');
      expect(result.canRetry).toBe(false);
    });
  });

  it('should retry with exponential backoff', async () => {
    let attempts = 0;
    const maxAttempts = 3;

    const failingFunction = async () => {
      attempts++;
      if (attempts < maxAttempts) {
        throw new Error('Still failing');
      }
      return 'success';
    };

    const result = await retryWithBackoff(failingFunction, {
      maxAttempts,
      initialDelayMs: 10,
      maxDelayMs: 100,
      backoffMultiplier: 2
    });

    expect(result).toBe('success');
    expect(attempts).toBe(maxAttempts);
  });

  it('should throw after max retries', async () => {
    const alwaysFailingFunction = async () => {
      throw new Error('Always fails');
    };

    await expect(
      retryWithBackoff(alwaysFailingFunction, {
        maxAttempts: 2,
        initialDelayMs: 10,
        maxDelayMs: 100,
        backoffMultiplier: 2
      })
    ).rejects.toThrow('Always fails');
  });
});
