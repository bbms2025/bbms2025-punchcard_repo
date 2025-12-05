import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import {
  challengeArbitrary,
  executionResultArbitrary,
  deckCardArbitrary,
  propertyTestConfig
} from '../test/propertyTestHelpers';
import { analyzeSolution } from './feedbackLoop';

/**
 * Tests for Feedback Loop Service
 * Property-based tests to validate feedback relevance
 * 
 * **Validates: Requirements 3.2, 3.3, 3.4**
 */

// Feature: dynamic-punchcard-ai, Property 5: Feedback Relevance
describe('Property 5: Feedback Relevance', () => {
  it('ensures feedback references specific aspects of card sequence or execution output', async () => {
    await fc.assert(
      fc.asyncProperty(
        challengeArbitrary,
        executionResultArbitrary,
        fc.array(deckCardArbitrary, { minLength: 1, maxLength: 10 }),
        async (challenge, executionResult, deck) => {
          // Use actual implementation
          const feedbackAnalysis = await analyzeSolution(
            challenge,
            executionResult,
            deck
          );

          // Property: Feedback must reference specific aspects
          const feedbackText = feedbackAnalysis.feedback.toLowerCase();
          const suggestionsText = feedbackAnalysis.suggestions.join(' ').toLowerCase();
          const nextStepsText = feedbackAnalysis.nextSteps.join(' ').toLowerCase();
          const allText = `${feedbackText} ${suggestionsText} ${nextStepsText}`;

          // Check if feedback references execution output
          const referencesOutput = executionResult.output && executionResult.output.length > 0 &&
            (feedbackText.includes(executionResult.output.toLowerCase().substring(0, 20)) ||
             feedbackText.includes('output') ||
             feedbackText.includes('result'));

          // Check if feedback references errors
          const referencesError = executionResult.error &&
            (feedbackText.includes(executionResult.error.toLowerCase().substring(0, 20)) ||
             feedbackText.includes('error') ||
             suggestionsText.includes('error'));

          // Check if feedback references the card sequence/deck
          const referencesDeck = allText.includes('card') ||
            allText.includes('sequence') ||
            allText.includes('program') ||
            allText.includes('solution');

          // Check if feedback references challenge objectives
          const referencesChallenge = challenge.objectives.some((obj: string) =>
            allText.includes(obj.toLowerCase().substring(0, 15))
          ) || allText.includes('challenge') ||
            allText.includes('objective') ||
            allText.includes('goal');

          // Feedback should reference at least one specific aspect
          // Requirements 3.2, 3.3: Must reference output or errors
          // Requirement 3.4: Must reference card sequence or challenge
          const isRelevant = referencesOutput ||
            referencesError ||
            referencesDeck ||
            referencesChallenge;

          // Additional checks for feedback structure
          const hasFeedback = feedbackAnalysis.feedback.length > 0;
          const hasSuggestions = feedbackAnalysis.suggestions.length > 0;
          const hasEncouragement = feedbackAnalysis.encouragement.length > 0;

          return isRelevant && hasFeedback && hasSuggestions && hasEncouragement;
        }
      ),
      propertyTestConfig
    );
  }, 60000); // 60 second timeout
});

describe('Feedback Loop Service - Unit Tests', () => {
  it.todo('should provide relevant feedback');
  it.todo('should analyze solutions correctly');
  it.todo('should generate helpful hints');
});
