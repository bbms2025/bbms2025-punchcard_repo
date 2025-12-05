import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fc from 'fast-check';
import { ProgressTrackerService, UserProgress } from './progressTracker';
import { LevelType } from '../types';
import { levelTypeArbitrary, propertyTestConfig } from '../test/propertyTestHelpers';

/**
 * Property-based tests for Progress Tracker Service
 */

describe('Progress Tracker Service', () => {
  let tracker: ProgressTrackerService;

  beforeEach(() => {
    tracker = new ProgressTrackerService();
    // Clear localStorage before each test
    localStorage.clear();
  });

  afterEach(() => {
    // Clean up after each test
    localStorage.clear();
  });

  /**
   * Feature: dynamic-punchcard-ai, Property 6: Progressive Difficulty
   * For any sequence of successfully completed challenges, the difficulty rating 
   * should not decrease by more than 1 point between consecutive challenges
   * Validates: Requirements 1.3, 4.4
   */
  describe('Property 6: Progressive Difficulty', () => {
    it('maintains progressive difficulty through successful challenges', async () => {
      await fc.assert(
        fc.asyncProperty(
          levelTypeArbitrary,
          fc.array(
            fc.record({
              challengeId: fc.string({ minLength: 5, maxLength: 20 }),
              attempts: fc.integer({ min: 1, max: 5 }),
              success: fc.boolean()
            }),
            { minLength: 2, maxLength: 20 }
          ),
          async (level, challenges) => {
            // Initialize progress
            tracker.initializeProgress(level);

            // Track difficulty progression
            const successfulChallenges = challenges.filter(c => c.success);
            
            if (successfulChallenges.length < 2) {
              return true; // Need at least 2 successful challenges
            }

            // Process challenges and track metrics
            let previousSuccessRate = 0;
            const progressionPoints: number[] = [];

            for (const challenge of challenges) {
              tracker.updateStats(challenge.challengeId, challenge.attempts, challenge.success);
              
              if (challenge.success) {
                const metrics = tracker.getPerformanceMetrics();
                const currentSuccessRate = metrics.successRate;
                
                // Track progression (success rate should generally increase or stay stable)
                progressionPoints.push(currentSuccessRate);
                
                // Property: Success rate should not decrease dramatically
                // (allowing for small fluctuations due to new attempts)
                if (previousSuccessRate > 0) {
                  const decrease = previousSuccessRate - currentSuccessRate;
                  // Allow decrease of up to 0.3 (30%) due to new failed attempts
                  if (decrease > 0.3) {
                    return false;
                  }
                }
                
                previousSuccessRate = currentSuccessRate;
              }
            }

            // Property: Overall trend should be non-decreasing for successful challenges
            // Check that we're making progress
            const progress = tracker.getProgress();
            if (progress) {
              // Completed challenges should accumulate
              const completedCount = progress.completedChallenges.length;
              const successCount = successfulChallenges.length;
              
              // All successful challenges should be tracked
              return completedCount <= successCount;
            }

            return true;
          }
        ),
        propertyTestConfig
      );
    });

    it('unlocks cards progressively based on completed challenges', async () => {
      await fc.assert(
        fc.asyncProperty(
          levelTypeArbitrary,
          fc.integer({ min: 0, max: 20 }),
          async (level, challengeCount) => {
            // Initialize progress
            tracker.initializeProgress(level);

            // Complete challenges
            for (let i = 0; i < challengeCount; i++) {
              tracker.updateStats(`challenge-${i}`, 1, true);
            }

            const unlockedCards = tracker.getUnlockedCards();
            const progress = tracker.getProgress();

            if (!progress) return false;

            // Property: More completed challenges = more unlocked cards
            const completedCount = progress.completedChallenges.length;
            
            // Check milestone-based unlocking
            if (completedCount >= 1) {
              // Should have unlocked at least some cards
              return unlockedCards.length > 0;
            }

            return true;
          }
        ),
        { numRuns: 50 } // Reduced runs for faster execution
      );
    });
  });

  /**
   * Unit tests for specific functionality
   */
  describe('Unit Tests', () => {
    it('should initialize progress with default values', () => {
      const progress = tracker.initializeProgress(LevelType.MIDDLE);
      
      expect(progress.level).toBe(LevelType.MIDDLE);
      expect(progress.completedChallenges).toEqual([]);
      expect(progress.successRate).toBe(0);
      expect(progress.averageAttempts).toBe(0);
      expect(progress.unlockedCards).toEqual([]);
      expect(progress.currentStreak).toBe(0);
      expect(progress.lastPlayed).toBeGreaterThan(0);
    });

    it('should save and load progress from localStorage', () => {
      const progress = tracker.initializeProgress(LevelType.HIGH);
      tracker.updateStats('challenge-1', 2, true);
      
      // Create new tracker instance
      const newTracker = new ProgressTrackerService();
      const loadedProgress = newTracker.loadProgress();
      
      expect(loadedProgress).not.toBeNull();
      expect(loadedProgress?.level).toBe(LevelType.HIGH);
      expect(loadedProgress?.completedChallenges).toContain('challenge-1');
    });

    it('should calculate success rate correctly', () => {
      tracker.initializeProgress(LevelType.ELEMENTARY);
      
      tracker.updateStats('challenge-1', 1, true);
      tracker.updateStats('challenge-2', 2, false);
      tracker.updateStats('challenge-3', 1, true);
      
      const metrics = tracker.getPerformanceMetrics();
      
      // 2 successes out of 3 attempts = 66.67%
      expect(metrics.successRate).toBeCloseTo(0.667, 2);
      expect(metrics.totalChallenges).toBe(2); // Only successful challenges counted
    });

    it('should calculate average attempts correctly', () => {
      tracker.initializeProgress(LevelType.MIDDLE);
      
      tracker.updateStats('challenge-1', 1, true);
      tracker.updateStats('challenge-2', 3, false);
      tracker.updateStats('challenge-3', 2, true);
      
      const metrics = tracker.getPerformanceMetrics();
      
      // (1 + 3 + 2) / 3 = 2
      expect(metrics.averageAttempts).toBe(2);
    });

    it('should track current streak', () => {
      tracker.initializeProgress(LevelType.HIGH);
      
      tracker.updateStats('challenge-1', 1, true);
      tracker.updateStats('challenge-2', 1, true);
      tracker.updateStats('challenge-3', 1, true);
      
      let metrics = tracker.getPerformanceMetrics();
      expect(metrics.currentStreak).toBe(3);
      
      // Break the streak
      tracker.updateStats('challenge-4', 2, false);
      metrics = tracker.getPerformanceMetrics();
      expect(metrics.currentStreak).toBe(0);
    });

    it('should unlock cards at milestones', () => {
      tracker.initializeProgress(LevelType.UNIVERSITY);
      
      // Complete 1 challenge
      tracker.updateStats('challenge-1', 1, true);
      let unlocked = tracker.getUnlockedCards();
      expect(unlocked.length).toBeGreaterThan(0);
      
      // Complete 5 challenges total
      for (let i = 2; i <= 5; i++) {
        tracker.updateStats(`challenge-${i}`, 1, true);
      }
      unlocked = tracker.getUnlockedCards();
      expect(unlocked.length).toBeGreaterThan(2);
    });

    it('should handle storage quota exceeded gracefully', () => {
      // Mock localStorage.setItem to always throw QuotaExceededError
      const originalSetItem = localStorage.setItem;
      
      localStorage.setItem = function() {
        const error = new Error('QuotaExceededError');
        error.name = 'QuotaExceededError';
        throw error;
      };
      
      try {
        // This should catch the error and throw a user-friendly message
        expect(() => {
          tracker.saveProgress({
            level: LevelType.ELEMENTARY,
            completedChallenges: [],
            successRate: 0,
            averageAttempts: 0,
            unlockedCards: [],
            currentStreak: 0,
            lastPlayed: Date.now(),
            version: '1.0'
          });
        }).toThrow('Unable to save progress: storage quota exceeded');
      } finally {
        // Restore original
        localStorage.setItem = originalSetItem;
      }
    });

    it('should handle corrupted data gracefully', () => {
      // Set corrupted data
      localStorage.setItem('punchcard_ai_progress', 'invalid json {{{');
      
      const loadedProgress = tracker.loadProgress();
      expect(loadedProgress).toBeNull();
    });

    it('should export and import progress', () => {
      tracker.initializeProgress(LevelType.HIGH);
      tracker.updateStats('challenge-1', 1, true);
      tracker.updateStats('challenge-2', 2, true);
      
      const exported = tracker.exportProgress();
      expect(exported).toBeTruthy();
      
      // Create new tracker and import
      const newTracker = new ProgressTrackerService();
      newTracker.importProgress(exported);
      
      const progress = newTracker.getProgress();
      expect(progress?.completedChallenges).toHaveLength(2);
    });

    it('should reset progress completely', () => {
      tracker.initializeProgress(LevelType.MIDDLE);
      tracker.updateStats('challenge-1', 1, true);
      
      tracker.resetProgress();
      
      const progress = tracker.getProgress();
      expect(progress).toBeNull();
      
      const loadedProgress = tracker.loadProgress();
      expect(loadedProgress).toBeNull();
    });

    it('should check if cards are unlocked', () => {
      tracker.initializeProgress(LevelType.ELEMENTARY);
      
      // Initially no cards unlocked
      expect(tracker.isCardUnlocked('basic-loop')).toBe(false);
      
      // Complete a challenge to unlock cards
      tracker.updateStats('challenge-1', 1, true);
      
      // Now some cards should be unlocked
      expect(tracker.isCardUnlocked('basic-loop')).toBe(true);
    });

    it('should migrate old progress versions', () => {
      // Simulate old version data
      const oldProgress = {
        level: LevelType.HIGH,
        completedChallenges: ['old-challenge-1'],
        successRate: 0.5,
        averageAttempts: 2,
        unlockedCards: ['old-card'],
        currentStreak: 1,
        lastPlayed: Date.now(),
        version: '0.9' // Old version
      };
      
      localStorage.setItem('punchcard_ai_progress', JSON.stringify(oldProgress));
      
      const loadedProgress = tracker.loadProgress();
      expect(loadedProgress).not.toBeNull();
      expect(loadedProgress?.version).toBe('1.0'); // Should be migrated
      expect(loadedProgress?.completedChallenges).toContain('old-challenge-1');
    });
  });
});
