import { LevelType } from '../types';

const STORAGE_KEY = 'punchcard_ai_progress';
const STORAGE_VERSION = '1.0';

export interface UserProgress {
  level: LevelType;
  completedChallenges: string[];
  successRate: number;
  averageAttempts: number;
  unlockedCards: string[];
  currentStreak: number;
  lastPlayed: number;
  version: string;
  currentSubject?: {
    id: string;
    name: string;
    icon: string;
    description: string;
    level: LevelType;
    category: string;
    keywords: string[];
    isCustom: boolean;
  };
}

export interface ChallengeAttempt {
  challengeId: string;
  attempts: number;
  success: boolean;
  timestamp: number;
}

/**
 * Progress Tracker Service
 * Manages user progress, performance metrics, and card unlocking
 */
class ProgressTrackerService {
  private progress: UserProgress | null = null;
  private attemptHistory: ChallengeAttempt[] = [];

  /**
   * Initialize default progress for a level
   */
  private getDefaultProgress(level: LevelType): UserProgress {
    return {
      level,
      completedChallenges: [],
      successRate: 0,
      averageAttempts: 0,
      unlockedCards: [],
      currentStreak: 0,
      lastPlayed: Date.now(),
      version: STORAGE_VERSION
    };
  }

  /**
   * Save progress to local storage
   */
  saveProgress(progress: UserProgress): void {
    try {
      const data = JSON.stringify(progress);
      localStorage.setItem(STORAGE_KEY, data);
      this.progress = progress;
    } catch (error) {
      if (error instanceof Error && error.name === 'QuotaExceededError') {
        console.error('Storage quota exceeded. Clearing old data...');
        this.clearOldData();
        // Try again after clearing
        try {
          const data = JSON.stringify(progress);
          localStorage.setItem(STORAGE_KEY, data);
          this.progress = progress;
        } catch (retryError) {
          console.error('Failed to save progress after clearing:', retryError);
          throw new Error('Unable to save progress: storage quota exceeded');
        }
      } else {
        console.error('Error saving progress:', error);
        throw new Error('Failed to save progress');
      }
    }
  }

  /**
   * Load progress from local storage
   */
  loadProgress(): UserProgress | null {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) {
        return null;
      }

      const progress = JSON.parse(data) as UserProgress;
      
      // Validate data structure
      if (!this.validateProgress(progress)) {
        console.warn('Invalid progress data, resetting...');
        return null;
      }

      // Check version compatibility
      if (progress.version !== STORAGE_VERSION) {
        console.warn('Progress version mismatch, migrating...');
        return this.migrateProgress(progress);
      }

      this.progress = progress;
      return progress;
    } catch (error) {
      console.error('Error loading progress:', error);
      // Data corruption - return null to start fresh
      return null;
    }
  }

  /**
   * Validate progress data structure
   */
  private validateProgress(progress: any): boolean {
    const isValid = (
      progress &&
      typeof progress === 'object' &&
      typeof progress.level === 'string' &&
      Array.isArray(progress.completedChallenges) &&
      typeof progress.successRate === 'number' &&
      typeof progress.averageAttempts === 'number' &&
      Array.isArray(progress.unlockedCards) &&
      typeof progress.currentStreak === 'number' &&
      typeof progress.lastPlayed === 'number'
    );

    // Validate currentSubject if present
    if (isValid && progress.currentSubject) {
      return (
        typeof progress.currentSubject === 'object' &&
        typeof progress.currentSubject.id === 'string' &&
        typeof progress.currentSubject.name === 'string' &&
        typeof progress.currentSubject.icon === 'string' &&
        typeof progress.currentSubject.description === 'string' &&
        typeof progress.currentSubject.level === 'string' &&
        typeof progress.currentSubject.category === 'string' &&
        Array.isArray(progress.currentSubject.keywords) &&
        typeof progress.currentSubject.isCustom === 'boolean'
      );
    }

    return isValid;
  }

  /**
   * Migrate progress from old version to current version
   */
  private migrateProgress(oldProgress: any): UserProgress {
    // For now, just add missing fields with defaults
    return {
      level: oldProgress.level || LevelType.ELEMENTARY,
      completedChallenges: oldProgress.completedChallenges || [],
      successRate: oldProgress.successRate || 0,
      averageAttempts: oldProgress.averageAttempts || 0,
      unlockedCards: oldProgress.unlockedCards || [],
      currentStreak: oldProgress.currentStreak || 0,
      lastPlayed: oldProgress.lastPlayed || Date.now(),
      version: STORAGE_VERSION
    };
  }

  /**
   * Update stats after a challenge attempt
   */
  updateStats(challengeId: string, attempts: number, success: boolean): void {
    const currentProgress = this.progress || this.getDefaultProgress(LevelType.ELEMENTARY);

    // Record attempt
    const attempt: ChallengeAttempt = {
      challengeId,
      attempts,
      success,
      timestamp: Date.now()
    };
    this.attemptHistory.push(attempt);

    // Update completed challenges
    if (success && !currentProgress.completedChallenges.includes(challengeId)) {
      currentProgress.completedChallenges.push(challengeId);
    }

    // Calculate success rate
    const totalAttempts = this.attemptHistory.length;
    const successfulAttempts = this.attemptHistory.filter(a => a.success).length;
    currentProgress.successRate = totalAttempts > 0 ? successfulAttempts / totalAttempts : 0;

    // Calculate average attempts
    const totalAttemptsCount = this.attemptHistory.reduce((sum, a) => sum + a.attempts, 0);
    currentProgress.averageAttempts = totalAttempts > 0 ? totalAttemptsCount / totalAttempts : 0;

    // Update streak
    if (success) {
      currentProgress.currentStreak++;
    } else {
      currentProgress.currentStreak = 0;
    }

    // Update last played
    currentProgress.lastPlayed = Date.now();

    // Unlock cards based on progress
    this.updateUnlockedCards(currentProgress);

    // Save updated progress
    this.saveProgress(currentProgress);
  }

  /**
   * Unlock cards based on progress milestones
   */
  private updateUnlockedCards(progress: UserProgress): void {
    const completedCount = progress.completedChallenges.length;
    const newUnlocked: string[] = [];

    // Unlock cards at milestones
    const milestones = [
      { count: 1, cards: ['basic-loop', 'basic-condition'] },
      { count: 3, cards: ['advanced-loop', 'data-structure'] },
      { count: 5, cards: ['function-def', 'error-handling'] },
      { count: 10, cards: ['async-operation', 'api-call'] },
      { count: 15, cards: ['ml-model', 'neural-network'] }
    ];

    for (const milestone of milestones) {
      if (completedCount >= milestone.count) {
        for (const card of milestone.cards) {
          if (!progress.unlockedCards.includes(card)) {
            newUnlocked.push(card);
            progress.unlockedCards.push(card);
          }
        }
      }
    }

    // Unlock cards based on success rate
    if (progress.successRate >= 0.8 && !progress.unlockedCards.includes('expert-mode')) {
      newUnlocked.push('expert-mode');
      progress.unlockedCards.push('expert-mode');
    }

    if (newUnlocked.length > 0) {
      console.log('Unlocked new cards:', newUnlocked);
    }
  }

  /**
   * Get current progress
   */
  getProgress(): UserProgress | null {
    return this.progress;
  }

  /**
   * Initialize progress for a level
   */
  initializeProgress(level: LevelType): UserProgress {
    const progress = this.getDefaultProgress(level);
    this.saveProgress(progress);
    return progress;
  }

  /**
   * Reset progress (clear all data)
   */
  resetProgress(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
      this.progress = null;
      this.attemptHistory = [];
      console.log('Progress reset successfully');
    } catch (error) {
      console.error('Error resetting progress:', error);
      throw new Error('Failed to reset progress');
    }
  }

  /**
   * Export progress as JSON string
   */
  exportProgress(): string {
    const currentProgress = this.progress || this.getDefaultProgress(LevelType.ELEMENTARY);
    return JSON.stringify({
      progress: currentProgress,
      attemptHistory: this.attemptHistory,
      exportDate: new Date().toISOString()
    }, null, 2);
  }

  /**
   * Import progress from JSON string
   */
  importProgress(jsonData: string): void {
    try {
      const data = JSON.parse(jsonData);
      
      if (!data.progress || !this.validateProgress(data.progress)) {
        throw new Error('Invalid progress data format');
      }

      this.progress = data.progress;
      this.attemptHistory = data.attemptHistory || [];
      this.saveProgress(this.progress);
      
      console.log('Progress imported successfully');
    } catch (error) {
      console.error('Error importing progress:', error);
      throw new Error('Failed to import progress: invalid data format');
    }
  }

  /**
   * Clear old data to free up storage space
   */
  private clearOldData(): void {
    try {
      // Keep only recent attempt history (last 50 attempts)
      if (this.attemptHistory.length > 50) {
        this.attemptHistory = this.attemptHistory.slice(-50);
      }

      // Clear other app data if needed
      const keysToCheck = Object.keys(localStorage);
      for (const key of keysToCheck) {
        if (key.startsWith('punchcard_') && key !== STORAGE_KEY) {
          localStorage.removeItem(key);
        }
      }
    } catch (error) {
      console.error('Error clearing old data:', error);
    }
  }

  /**
   * Get performance metrics
   */
  getPerformanceMetrics(): {
    successRate: number;
    averageAttempts: number;
    totalChallenges: number;
    currentStreak: number;
  } {
    const progress = this.progress || this.getDefaultProgress(LevelType.ELEMENTARY);
    return {
      successRate: progress.successRate,
      averageAttempts: progress.averageAttempts,
      totalChallenges: progress.completedChallenges.length,
      currentStreak: progress.currentStreak
    };
  }

  /**
   * Check if a card is unlocked
   */
  isCardUnlocked(cardId: string): boolean {
    const progress = this.progress || this.getDefaultProgress(LevelType.ELEMENTARY);
    return progress.unlockedCards.includes(cardId);
  }

  /**
   * Get unlocked cards
   */
  getUnlockedCards(): string[] {
    const progress = this.progress || this.getDefaultProgress(LevelType.ELEMENTARY);
    return [...progress.unlockedCards];
  }

  /**
   * Update current subject in progress
   */
  updateCurrentSubject(subject: {
    id: string;
    name: string;
    icon: string;
    description: string;
    level: LevelType;
    category: string;
    keywords: string[];
    isCustom: boolean;
  } | null): void {
    const currentProgress = this.progress || this.getDefaultProgress(LevelType.ELEMENTARY);
    
    if (subject) {
      currentProgress.currentSubject = subject;
    } else {
      delete currentProgress.currentSubject;
    }
    
    currentProgress.lastPlayed = Date.now();
    this.saveProgress(currentProgress);
  }

  /**
   * Get current subject from progress
   */
  getCurrentSubject(): UserProgress['currentSubject'] | null {
    const progress = this.progress || this.loadProgress();
    return progress?.currentSubject || null;
  }

  /**
   * Update level in progress
   */
  updateLevel(level: LevelType): void {
    const currentProgress = this.progress || this.getDefaultProgress(level);
    currentProgress.level = level;
    currentProgress.lastPlayed = Date.now();
    this.saveProgress(currentProgress);
  }
}

// Export singleton instance
export const progressTracker = new ProgressTrackerService();

// Export class for testing
export { ProgressTrackerService };
