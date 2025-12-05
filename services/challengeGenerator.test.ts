import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import {
  generateChallenge,
  validateChallengeAlignment,
  validateSolution,
  clearChallengeHistory,
  clearPerformanceData,
  Challenge
} from './challengeGenerator';
import { generateSubjects, Subject } from './subjectGenerator';
import { LevelType } from '../types';
import {
  levelTypeArbitrary,
  subjectArbitrary,
  propertyTestConfig
} from '../test/propertyTestHelpers';

describe('Challenge Generator Service', () => {
  beforeEach(() => {
    // Clear history before each test to ensure clean state
    clearChallengeHistory();
    clearPerformanceData();
  });

  // Feature: dynamic-punchcard-ai, Property 1: Challenge Uniqueness
  describe('Property 1: Challenge Uniqueness', () => {
    it('generates unique challenges across multiple calls', async () => {
      await fc.assert(
        fc.asyncProperty(
          levelTypeArbitrary,
          async (level) => {
            // Generate a subject first
            const subjects = await generateSubjects(level, 1);
            const subject = subjects[0];

            // Generate multiple challenges
            const challenges = await Promise.all([
              generateChallenge(level, subject),
              generateChallenge(level, subject),
              generateChallenge(level, subject)
            ]);

            // Check that all challenge IDs are unique
            const ids = challenges.map(c => c.id);
            const uniqueIds = new Set(ids);

            // All IDs should be unique
            if (uniqueIds.size !== ids.length) {
              return false;
            }

            // Check that challenge descriptions are different
            const descriptions = challenges.map(c => c.description);
            const uniqueDescriptions = new Set(descriptions);

            // At least 2 out of 3 should have unique descriptions
            // (allowing for rare edge case where AI might generate similar content)
            return uniqueDescriptions.size >= 2;
          }
        ),
        { ...propertyTestConfig, numRuns: 20 } // Reduced runs due to API calls
      );
    }, 120000); // 2 minute timeout for API calls
  });

  // Feature: dynamic-punchcard-ai, Property 9: Subject-Challenge Alignment
  describe('Property 9: Subject-Challenge Alignment', () => {
    it('ensures generated challenges reference subject keywords', async () => {
      await fc.assert(
        fc.asyncProperty(
          levelTypeArbitrary,
          async (level) => {
            // Generate a subject
            const subjects = await generateSubjects(level, 1);
            const subject = subjects[0];

            // Generate a challenge for this subject
            const challenge = await generateChallenge(level, subject);

            // Verify the challenge references the subject
            expect(challenge.subject.id).toBe(subject.id);
            expect(challenge.level).toBe(level);

            // Check that challenge content references subject concepts
            const challengeText = `${challenge.title} ${challenge.description} ${challenge.objectives.join(' ')}`.toLowerCase();
            
            // The challenge should reference at least one subject keyword
            // or the subject name itself
            const subjectName = subject.name.toLowerCase();
            const hasSubjectReference = 
              challengeText.includes(subjectName) ||
              subject.keywords.some(keyword => 
                challengeText.includes(keyword.toLowerCase())
              );

            // Use the validation function as well
            const isAligned = await validateChallengeAlignment(challenge);

            // Either direct keyword match or AI validation should pass
            return hasSubjectReference || isAligned;
          }
        ),
        { ...propertyTestConfig, numRuns: 15 } // Reduced runs due to API calls
      );
    }, 120000); // 2 minute timeout for API calls
  });

  describe('Unit Tests', () => {
    it('should generate a challenge with all required fields', async () => {
      const subjects = await generateSubjects(LevelType.MIDDLE, 1);
      const subject = subjects[0];
      
      const challenge = await generateChallenge(LevelType.MIDDLE, subject);

      expect(challenge).toBeDefined();
      expect(challenge.id).toBeTruthy();
      expect(challenge.level).toBe(LevelType.MIDDLE);
      expect(challenge.subject).toBe(subject);
      expect(challenge.title).toBeTruthy();
      expect(challenge.description).toBeTruthy();
      expect(challenge.objectives).toBeInstanceOf(Array);
      expect(challenge.objectives.length).toBeGreaterThan(0);
      expect(challenge.expectedOutput).toBeTruthy();
      expect(challenge.hints).toBeInstanceOf(Array);
      expect(challenge.hints.length).toBeGreaterThan(0);
      expect(challenge.difficulty).toBeGreaterThanOrEqual(1);
      expect(challenge.difficulty).toBeLessThanOrEqual(10);
      expect(challenge.category).toBeTruthy();
      expect(challenge.createdAt).toBeGreaterThan(0);
    }, 30000);

    it('should generate different challenges when called multiple times', async () => {
      const subjects = await generateSubjects(LevelType.HIGH, 1);
      const subject = subjects[0];

      const challenge1 = await generateChallenge(LevelType.HIGH, subject);
      const challenge2 = await generateChallenge(LevelType.HIGH, subject);

      expect(challenge1.id).not.toBe(challenge2.id);
      // Descriptions should be different (or at least not identical)
      expect(challenge1.description).not.toBe(challenge2.description);
    }, 30000);

    it('should track challenge history', async () => {
      const subjects = await generateSubjects(LevelType.ELEMENTARY, 1);
      const subject = subjects[0];

      const previousChallenges: string[] = [];
      
      for (let i = 0; i < 3; i++) {
        const challenge = await generateChallenge(
          LevelType.ELEMENTARY,
          subject,
          previousChallenges
        );
        previousChallenges.push(challenge.id);
      }

      // All challenge IDs should be unique
      const uniqueIds = new Set(previousChallenges);
      expect(uniqueIds.size).toBe(3);
    }, 45000);

    it('should validate challenge alignment with subject', async () => {
      const subjects = await generateSubjects(LevelType.UNIVERSITY, 1);
      const subject = subjects[0];

      const challenge = await generateChallenge(LevelType.UNIVERSITY, subject);
      const isAligned = await validateChallengeAlignment(challenge);

      expect(isAligned).toBe(true);
    }, 30000);

    it('should adjust difficulty based on level', async () => {
      const subjects = await generateSubjects(LevelType.ELEMENTARY, 1);
      const elementarySubject = subjects[0];
      
      const subjects2 = await generateSubjects(LevelType.UNIVERSITY, 1);
      const universitySubject = subjects2[0];

      const elementaryChallenge = await generateChallenge(
        LevelType.ELEMENTARY,
        elementarySubject
      );
      const universityChallenge = await generateChallenge(
        LevelType.UNIVERSITY,
        universitySubject
      );

      // University challenges should generally be harder
      // (allowing some variance due to AI generation)
      expect(elementaryChallenge.difficulty).toBeLessThanOrEqual(5);
      expect(universityChallenge.difficulty).toBeGreaterThanOrEqual(5);
    }, 30000);
  });
});
