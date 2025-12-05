import * as fc from 'fast-check';
import { LevelType, CardCategory, ExecutionResult } from '../types';

/**
 * Property-based testing helpers for PunchCard.AI
 * These arbitraries generate random test data for property tests
 */

/**
 * Arbitrary for LevelType enum
 */
export const levelTypeArbitrary = fc.constantFrom(
  LevelType.ELEMENTARY,
  LevelType.MIDDLE,
  LevelType.HIGH,
  LevelType.UNIVERSITY
);

/**
 * Arbitrary for CardCategory enum
 */
export const cardCategoryArbitrary = fc.constantFrom(
  CardCategory.INPUT,
  CardCategory.PROCESS,
  CardCategory.OUTPUT,
  CardCategory.CONTROL,
  CardCategory.DATA,
  CardCategory.AI
);

/**
 * Arbitrary for generating card data
 */
export const cardDataArbitrary = fc.record({
  id: fc.uuid(),
  type: cardCategoryArbitrary,
  title: fc.string({ minLength: 3, maxLength: 20 }),
  icon: fc.string({ minLength: 1, maxLength: 2 }),
  description: fc.string({ minLength: 10, maxLength: 100 }),
  complexity: fc.integer({ min: 1, max: 5 })
});

/**
 * Arbitrary for generating deck cards
 */
export const deckCardArbitrary = fc.record({
  id: fc.uuid(),
  type: cardCategoryArbitrary,
  title: fc.string({ minLength: 3, maxLength: 20 }),
  icon: fc.string({ minLength: 1, maxLength: 2 }),
  description: fc.string({ minLength: 10, maxLength: 100 }),
  complexity: fc.integer({ min: 1, max: 5 }),
  instanceId: fc.uuid()
});

/**
 * Arbitrary for generating subject keywords
 */
export const subjectKeywordsArbitrary = fc.array(
  fc.string({ minLength: 3, maxLength: 15 }),
  { minLength: 3, maxLength: 10 }
);

/**
 * Arbitrary for subject categories
 */
export const subjectCategoryArbitrary = fc.constantFrom(
  'robotics',
  'art',
  'science',
  'games',
  'data',
  'web',
  'ai',
  'custom'
);

/**
 * Arbitrary for generating subjects
 */
export const subjectArbitrary = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 5, maxLength: 30 }),
  icon: fc.string({ minLength: 1, maxLength: 2 }),
  description: fc.string({ minLength: 20, maxLength: 150 }),
  level: levelTypeArbitrary,
  category: subjectCategoryArbitrary,
  keywords: subjectKeywordsArbitrary,
  isCustom: fc.boolean()
});

/**
 * Arbitrary for generating challenge objectives
 */
export const challengeObjectivesArbitrary = fc.array(
  fc.string({ minLength: 10, maxLength: 100 }),
  { minLength: 1, maxLength: 5 }
);

/**
 * Arbitrary for challenge categories
 */
export const challengeCategoryArbitrary = fc.constantFrom(
  'algorithm',
  'data-processing',
  'control-flow',
  'ai-ml'
);

/**
 * Arbitrary for generating challenges
 */
export const challengeArbitrary = fc.record({
  id: fc.uuid(),
  level: levelTypeArbitrary,
  subject: subjectArbitrary,
  title: fc.string({ minLength: 10, maxLength: 50 }),
  description: fc.string({ minLength: 30, maxLength: 200 }),
  objectives: challengeObjectivesArbitrary,
  expectedOutput: fc.string({ minLength: 5, maxLength: 100 }),
  hints: fc.array(fc.string({ minLength: 10, maxLength: 100 }), { minLength: 1, maxLength: 5 }),
  difficulty: fc.integer({ min: 1, max: 10 }),
  category: challengeCategoryArbitrary,
  createdAt: fc.integer({ min: 1000000000000, max: 9999999999999 })
});

/**
 * Arbitrary for generating execution results
 */
export const executionResultArbitrary = fc.record({
  code: fc.string({ minLength: 10, maxLength: 200 }),
  output: fc.string({ minLength: 0, maxLength: 200 }),
  success: fc.boolean(),
  error: fc.option(fc.string({ minLength: 5, maxLength: 100 })),
  executionTime: fc.option(fc.integer({ min: 1, max: 5000 })),
  memoryUsed: fc.option(fc.integer({ min: 1024, max: 1048576 }))
});

/**
 * Configuration for property tests
 * Ensures minimum 100 iterations as per design document
 */
export const propertyTestConfig = {
  numRuns: 100,
  verbose: true
};

/**
 * Helper to run property tests with standard configuration
 */
export async function runPropertyTest<T>(
  arbitrary: fc.Arbitrary<T>,
  predicate: (value: T) => boolean | Promise<boolean>,
  config = propertyTestConfig
): Promise<void> {
  await fc.assert(
    fc.asyncProperty(arbitrary, predicate),
    config
  );
}
