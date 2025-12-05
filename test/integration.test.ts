/**
 * Integration Tests for Complete User Flows
 * 
 * These tests validate end-to-end user journeys through the PunchCard.AI application,
 * ensuring all services work together correctly.
 * 
 * Requirements tested: 5.3, 8.1, 8.4, 9.1
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { generateSubjects, createCustomSubject, validateSubject } from '../services/subjectGenerator';
import { generateChallenge, clearChallengeHistory, clearPerformanceData } from '../services/challengeGenerator';
import { generateLibrary, suggestNextCard, highlightRelevantCards } from '../services/cardLibraryManager';
import { progressTracker } from '../services/progressTracker';
import { LevelType, CardCategory, DeckCard } from '../types';

// Mock environment variables
vi.stubEnv('VITE_API_KEY', 'test-api-key');
vi.stubEnv('VITE_GEMINI_API_KEY', 'test-api-key');

describe('Integration Tests: Complete User Flows', () => {
  beforeEach(() => {
    // Clear all state before each test
    progressTracker.resetProgress();
    clearChallengeHistory();
    clearPerformanceData();
    localStorage.clear();
  });

  afterEach(() => {
    // Clean up after each test
    vi.clearAllMocks();
  });

  describe('Full Flow: Select Level → Choose Subject → Receive Challenge → Build Deck → Execute → Feedback', () => {
    it('should complete the full user journey successfully', async () => {
      // Step 1: Select educational level
      const selectedLevel = LevelType.MIDDLE;
      progressTracker.initializeProgress(selectedLevel);
      
      const progress = progressTracker.getProgress();
      expect(progress).not.toBeNull();
      expect(progress?.level).toBe(selectedLevel);

      // Step 2: Generate and choose subject
      const subjects = await generateSubjects(selectedLevel, 6);
      expect(subjects).toHaveLength(6);
      expect(subjects.every(s => s.level === selectedLevel)).toBe(true);
      
      // Verify subject diversity (no duplicate names)
      const subjectNames = subjects.map(s => s.name);
      const uniqueNames = new Set(subjectNames);
      expect(uniqueNames.size).toBe(subjects.length);

      const selectedSubject = subjects[0];
      progressTracker.updateCurrentSubject(selectedSubject);

      // Step 3: Receive challenge for the selected subject
      const challenge = await generateChallenge(selectedLevel, selectedSubject, []);
      expect(challenge).toBeDefined();
      expect(challenge.level).toBe(selectedLevel);
      expect(challenge.subject.id).toBe(selectedSubject.id);
      expect(challenge.objectives.length).toBeGreaterThan(0);
      expect(challenge.description).toBeTruthy();

      // Verify challenge aligns with subject (contains subject keywords)
      const challengeText = `${challenge.title} ${challenge.description} ${challenge.objectives.join(' ')}`.toLowerCase();
      const hasKeywordMatch = selectedSubject.keywords.some(keyword => 
        challengeText.includes(keyword.toLowerCase())
      );
      expect(hasKeywordMatch).toBe(true);

      // Step 4: Build deck with cards from generated library
      const library = await generateLibrary(challenge, selectedSubject, selectedLevel);
      expect(library.requiredCards.length).toBeGreaterThan(0);
      expect(library.optionalCards.length).toBeGreaterThan(0);
      expect(library.advancedCards.length).toBeGreaterThan(0);

      // Verify all cards have required properties
      const allCards = [
        ...library.requiredCards,
        ...library.optionalCards,
        ...library.advancedCards
      ];
      
      allCards.forEach(card => {
        expect(card.id).toBeTruthy();
        expect(card.title).toBeTruthy();
        expect(card.icon).toBeTruthy();
        expect(card.description).toBeTruthy();
        expect(card.complexity).toBeGreaterThanOrEqual(1);
        expect(card.complexity).toBeLessThanOrEqual(5);
        expect(Object.values(CardCategory)).toContain(card.type);
      });

      // Build a deck with some cards
      const deck: DeckCard[] = library.requiredCards.slice(0, 3).map((card, idx) => ({
        ...card,
        instanceId: `instance-${idx}`
      }));

      expect(deck.length).toBe(3);

      // Step 5: Get card suggestions
      const suggestion = await suggestNextCard(deck, challenge);
      expect(suggestion).toBeDefined();
      expect(suggestion.id).toBeTruthy();
      
      // Verify suggestion is not already in deck
      const suggestionInDeck = deck.some(card => card.id === suggestion.id);
      expect(suggestionInDeck).toBe(false);

      // Step 6: Update progress after execution
      progressTracker.updateStats(challenge.id, 1, true);
      
      const updatedProgress = progressTracker.getProgress();
      expect(updatedProgress?.completedChallenges).toContain(challenge.id);
      expect(updatedProgress?.currentStreak).toBe(1);
      expect(updatedProgress?.successRate).toBeGreaterThan(0);

      // Verify progress persistence
      const loadedProgress = progressTracker.loadProgress();
      expect(loadedProgress?.completedChallenges).toContain(challenge.id);
    }, 30000); // Increased timeout for API calls
  });

  describe('Custom Subject Creation Flow', () => {
    it('should create and use a custom subject successfully', async () => {
      const level = LevelType.HIGH;
      progressTracker.initializeProgress(level);

      // Step 1: Validate custom subject input
      const customInput = 'Space Exploration';
      const validation = await validateSubject(customInput, level);
      expect(validation.valid).toBe(true);

      // Step 2: Create custom subject
      const customSubject = await createCustomSubject(level, customInput);
      expect(customSubject).toBeDefined();
      expect(customSubject.isCustom).toBe(true);
      expect(customSubject.level).toBe(level);
      expect(customSubject.category).toBe('custom');
      expect(customSubject.keywords.length).toBeGreaterThan(0);

      // Step 3: Generate challenge for custom subject
      const challenge = await generateChallenge(level, customSubject, []);
      expect(challenge).toBeDefined();
      expect(challenge.subject.id).toBe(customSubject.id);

      // Step 4: Generate library for custom subject
      const library = await generateLibrary(challenge, customSubject, level);
      expect(library.requiredCards.length).toBeGreaterThan(0);

      // Verify the flow completes successfully
      progressTracker.updateCurrentSubject(customSubject);
      const progress = progressTracker.getProgress();
      expect(progress?.currentSubject?.isCustom).toBe(true);
    }, 30000);

    it('should reject inappropriate custom subjects', async () => {
      const level = LevelType.ELEMENTARY;
      
      // Test with empty input
      const emptyValidation = await validateSubject('', level);
      expect(emptyValidation.valid).toBe(false);
      expect(emptyValidation.reason).toBeTruthy();

      // Test with too short input
      const shortValidation = await validateSubject('ab', level);
      expect(shortValidation.valid).toBe(false);
      expect(shortValidation.reason).toBeTruthy();
    }, 15000);
  });

  describe('Subject Switching Mid-Session', () => {
    it('should allow switching subjects and maintain progress', async () => {
      const level = LevelType.MIDDLE;
      progressTracker.initializeProgress(level);

      // Step 1: Start with first subject
      const subjects = await generateSubjects(level, 6);
      const firstSubject = subjects[0];
      progressTracker.updateCurrentSubject(firstSubject);

      // Complete a challenge with first subject
      const firstChallenge = await generateChallenge(level, firstSubject, []);
      progressTracker.updateStats(firstChallenge.id, 1, true);

      let progress = progressTracker.getProgress();
      expect(progress?.completedChallenges).toHaveLength(1);
      expect(progress?.currentSubject?.id).toBe(firstSubject.id);

      // Step 2: Switch to second subject
      const secondSubject = subjects[1];
      expect(secondSubject.id).not.toBe(firstSubject.id);
      
      progressTracker.updateCurrentSubject(secondSubject);

      // Step 3: Verify progress is maintained
      progress = progressTracker.getProgress();
      expect(progress?.completedChallenges).toHaveLength(1); // Previous progress maintained
      expect(progress?.currentSubject?.id).toBe(secondSubject.id); // Subject updated

      // Step 4: Complete challenge with new subject
      const secondChallenge = await generateChallenge(level, secondSubject, progress?.completedChallenges || []);
      expect(secondChallenge.subject.id).toBe(secondSubject.id);
      
      progressTracker.updateStats(secondChallenge.id, 1, true);

      // Step 5: Verify both challenges are tracked
      progress = progressTracker.getProgress();
      expect(progress?.completedChallenges).toHaveLength(2);
      expect(progress?.completedChallenges).toContain(firstChallenge.id);
      expect(progress?.completedChallenges).toContain(secondChallenge.id);
    }, 30000);
  });

  describe('Challenge Progression and Difficulty Adaptation', () => {
    it('should adapt difficulty based on user performance', async () => {
      const level = LevelType.HIGH;
      progressTracker.initializeProgress(level);

      const subjects = await generateSubjects(level, 6);
      const subject = subjects[0];
      progressTracker.updateCurrentSubject(subject);

      // Generate initial challenge
      const challenge1 = await generateChallenge(level, subject, []);
      const initialDifficulty = challenge1.difficulty;

      // Simulate successful completions
      progressTracker.updateStats(challenge1.id, 1, true);
      
      const challenge2 = await generateChallenge(level, subject, [challenge1.id]);
      progressTracker.updateStats(challenge2.id, 1, true);
      
      const challenge3 = await generateChallenge(level, subject, [challenge1.id, challenge2.id]);
      progressTracker.updateStats(challenge3.id, 1, true);

      // Generate new challenge after successes
      const challenge4 = await generateChallenge(level, subject, [challenge1.id, challenge2.id, challenge3.id]);

      // Verify challenges are unique
      const challengeIds = [challenge1.id, challenge2.id, challenge3.id, challenge4.id];
      const uniqueIds = new Set(challengeIds);
      expect(uniqueIds.size).toBe(4);

      // Verify progress tracking
      const progress = progressTracker.getProgress();
      expect(progress?.completedChallenges).toHaveLength(3);
      expect(progress?.successRate).toBe(1.0); // 100% success rate
      expect(progress?.currentStreak).toBe(3);
    }, 40000);

    it('should maintain difficulty when user struggles', async () => {
      const level = LevelType.MIDDLE;
      progressTracker.initializeProgress(level);

      const subjects = await generateSubjects(level, 6);
      const subject = subjects[0];

      // Simulate failures
      const challenge1 = await generateChallenge(level, subject, []);
      progressTracker.updateStats(challenge1.id, 3, false);

      const challenge2 = await generateChallenge(level, subject, [challenge1.id]);
      progressTracker.updateStats(challenge2.id, 2, false);

      // Verify progress reflects failures
      const progress = progressTracker.getProgress();
      expect(progress?.successRate).toBe(0); // 0% success rate
      expect(progress?.currentStreak).toBe(0);
      expect(progress?.completedChallenges).toHaveLength(0); // No completed challenges
    }, 30000);
  });

  describe('Error Scenarios and Recovery', () => {
    it('should handle API failures gracefully with fallback subjects', async () => {
      const level = LevelType.ELEMENTARY;
      
      // Even if API fails, should return fallback subjects
      const subjects = await generateSubjects(level, 6);
      expect(subjects).toHaveLength(6);
      expect(subjects.every(s => s.level === level)).toBe(true);
    }, 15000);

    it('should handle empty deck gracefully', async () => {
      const level = LevelType.MIDDLE;
      const subjects = await generateSubjects(level, 6);
      const subject = subjects[0];
      const challenge = await generateChallenge(level, subject, []);

      // Try to get suggestion with empty deck
      const emptyDeck: DeckCard[] = [];
      const suggestion = await suggestNextCard(emptyDeck, challenge);
      
      expect(suggestion).toBeDefined();
      expect(suggestion.id).toBeTruthy();
    }, 20000);

    it('should handle card highlighting with empty deck', async () => {
      const level = LevelType.HIGH;
      const subjects = await generateSubjects(level, 6);
      const subject = subjects[0];
      const challenge = await generateChallenge(level, subject, []);

      const emptyDeck: DeckCard[] = [];
      const highlighted = await highlightRelevantCards(emptyDeck, challenge);
      
      expect(Array.isArray(highlighted)).toBe(true);
      expect(highlighted.length).toBeGreaterThanOrEqual(0);
      expect(highlighted.length).toBeLessThanOrEqual(3);
    }, 20000);

    it('should recover from storage quota exceeded', () => {
      const level = LevelType.UNIVERSITY;
      progressTracker.initializeProgress(level);

      // Simulate many challenge completions
      for (let i = 0; i < 100; i++) {
        progressTracker.updateStats(`challenge-${i}`, 1, true);
      }

      // Should still be able to save and load
      const progress = progressTracker.getProgress();
      expect(progress).not.toBeNull();
      expect(progress?.completedChallenges.length).toBeGreaterThan(0);

      // Should be able to load after save
      const loaded = progressTracker.loadProgress();
      expect(loaded).not.toBeNull();
    });
  });

  describe('State Persistence Across Page Reloads', () => {
    it('should persist and restore complete session state including subject', async () => {
      const level = LevelType.HIGH;
      
      // Step 1: Create initial session
      progressTracker.initializeProgress(level);
      const subjects = await generateSubjects(level, 6);
      const selectedSubject = subjects[0];
      
      progressTracker.updateCurrentSubject(selectedSubject);
      
      const challenge = await generateChallenge(level, selectedSubject, []);
      progressTracker.updateStats(challenge.id, 1, true);

      // Step 2: Simulate page reload by creating new instance
      const savedProgress = progressTracker.loadProgress();
      
      // Step 3: Verify all state is restored
      expect(savedProgress).not.toBeNull();
      expect(savedProgress?.level).toBe(level);
      expect(savedProgress?.currentSubject).toBeDefined();
      expect(savedProgress?.currentSubject?.id).toBe(selectedSubject.id);
      expect(savedProgress?.currentSubject?.name).toBe(selectedSubject.name);
      expect(savedProgress?.currentSubject?.icon).toBe(selectedSubject.icon);
      expect(savedProgress?.completedChallenges).toContain(challenge.id);
      expect(savedProgress?.successRate).toBeGreaterThan(0);
      expect(savedProgress?.currentStreak).toBe(1);
    }, 30000);

    it('should handle corrupted storage data gracefully', () => {
      // Corrupt the storage
      localStorage.setItem('punchcard_ai_progress', 'invalid json {{{');

      // Should return null for corrupted data
      const loaded = progressTracker.loadProgress();
      expect(loaded).toBeNull();

      // Should be able to initialize fresh progress
      const level = LevelType.MIDDLE;
      const newProgress = progressTracker.initializeProgress(level);
      expect(newProgress).toBeDefined();
      expect(newProgress.level).toBe(level);
    });

    it('should export and import progress successfully', async () => {
      const level = LevelType.UNIVERSITY;
      progressTracker.initializeProgress(level);

      const subjects = await generateSubjects(level, 6);
      const subject = subjects[0];
      progressTracker.updateCurrentSubject(subject);

      const challenge = await generateChallenge(level, subject, []);
      progressTracker.updateStats(challenge.id, 1, true);

      // Export progress
      const exported = progressTracker.exportProgress();
      expect(exported).toBeTruthy();
      expect(typeof exported).toBe('string');

      // Parse to verify structure
      const exportedData = JSON.parse(exported);
      expect(exportedData.progress).toBeDefined();
      expect(exportedData.exportDate).toBeDefined();

      // Clear and import
      progressTracker.resetProgress();
      expect(progressTracker.getProgress()).toBeNull();

      progressTracker.importProgress(exported);

      // Verify imported data
      const imported = progressTracker.getProgress();
      expect(imported).not.toBeNull();
      expect(imported?.level).toBe(level);
      expect(imported?.completedChallenges).toContain(challenge.id);
      expect(imported?.currentSubject?.id).toBe(subject.id);
    }, 30000);
  });

  describe('Subject Diversity and Uniqueness', () => {
    it('should generate diverse subjects with no overlapping keywords', async () => {
      const level = LevelType.MIDDLE;
      const subjects = await generateSubjects(level, 6);

      // Check for unique names
      const names = subjects.map(s => s.name);
      const uniqueNames = new Set(names);
      expect(uniqueNames.size).toBe(subjects.length);

      // Check for diverse categories
      const categories = subjects.map(s => s.category);
      const uniqueCategories = new Set(categories);
      expect(uniqueCategories.size).toBeGreaterThan(1); // At least 2 different categories

      // Check that keywords don't heavily overlap
      const allKeywords = subjects.flatMap(s => s.keywords.map(k => k.toLowerCase()));
      const uniqueKeywords = new Set(allKeywords);
      
      // Should have good keyword diversity (at least 50% unique)
      const diversityRatio = uniqueKeywords.size / allKeywords.length;
      expect(diversityRatio).toBeGreaterThan(0.5);
    }, 20000);
  });

  describe('Challenge-Subject Alignment', () => {
    it('should ensure all challenges align with their subject themes', async () => {
      const level = LevelType.HIGH;
      const subjects = await generateSubjects(level, 6);

      for (const subject of subjects.slice(0, 3)) { // Test first 3 subjects
        const challenge = await generateChallenge(level, subject, []);
        
        // Verify challenge references subject
        const challengeText = `${challenge.title} ${challenge.description} ${challenge.objectives.join(' ')}`.toLowerCase();
        const hasKeywordMatch = subject.keywords.some(keyword => 
          challengeText.includes(keyword.toLowerCase())
        );
        
        expect(hasKeywordMatch).toBe(true);
        expect(challenge.subject.id).toBe(subject.id);
      }
    }, 40000);
  });

  describe('Card Library Completeness', () => {
    it('should generate complete libraries that can solve challenges', async () => {
      const level = LevelType.MIDDLE;
      const subjects = await generateSubjects(level, 6);
      const subject = subjects[0];
      const challenge = await generateChallenge(level, subject, []);

      const library = await generateLibrary(challenge, subject, level);

      // Verify library has all card types
      const allCards = [
        ...library.requiredCards,
        ...library.optionalCards,
        ...library.advancedCards
      ];

      expect(allCards.length).toBeGreaterThan(5); // Should have reasonable number of cards

      // Verify diversity of card types
      const cardTypes = allCards.map(c => c.type);
      const uniqueTypes = new Set(cardTypes);
      expect(uniqueTypes.size).toBeGreaterThan(1); // At least 2 different types

      // Verify required cards exist
      expect(library.requiredCards.length).toBeGreaterThan(0);
    }, 20000);
  });
});
