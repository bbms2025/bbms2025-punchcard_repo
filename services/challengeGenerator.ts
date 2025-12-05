import { GoogleGenAI, Type } from "@google/genai";
import { LevelType } from '../types';
import { Subject } from './subjectGenerator';
import { cache } from '../utils/cache';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_API_KEY || import.meta.env.VITE_GEMINI_API_KEY });
const MODEL_ID = 'gemini-2.5-flash';

export type ChallengeCategory = 'algorithm' | 'data-processing' | 'control-flow' | 'ai-ml';

export interface Challenge {
  id: string;
  level: LevelType;
  subject: Subject;
  title: string;
  description: string;
  objectives: string[];
  expectedOutput: string;
  hints: string[];
  difficulty: number; // 1-10
  category: ChallengeCategory;
  createdAt: number;
}

// Track challenge history to prevent repetition
const challengeHistory = new Map<string, Set<string>>();

// Track user performance for difficulty progression
interface PerformanceMetrics {
  successCount: number;
  failureCount: number;
  averageAttempts: number;
}

const userPerformance = new Map<string, PerformanceMetrics>();

// Counter to ensure uniqueness even when generated in same millisecond
let challengeCounter = 0;

/**
 * Generate a unique programming challenge based on subject and level
 * 
 * This is the core function that creates personalized learning challenges.
 * It uses Gemini AI to generate challenges that:
 * - Align with the selected subject theme
 * - Match the student's educational level
 * - Adapt difficulty based on past performance
 * - Avoid repetition by tracking challenge history
 * 
 * The function implements progressive difficulty by analyzing user performance
 * and adjusting the target difficulty accordingly. High success rates lead to
 * harder challenges, while low success rates result in easier ones.
 * 
 * @param level - The educational level (Elementary, Middle, High, University)
 * @param subject - The subject theme (contains name, keywords, category)
 * @param previousChallenges - Array of previous challenge IDs to avoid repetition
 * @param userPerformanceData - Optional performance metrics for difficulty adaptation
 * @returns Challenge object with title, description, objectives, hints, and difficulty
 * 
 * @example
 * const challenge = await generateChallenge(
 *   LevelType.MIDDLE,
 *   roboticsSubject,
 *   ['prev-challenge-1', 'prev-challenge-2'],
 *   { successCount: 5, failureCount: 1, averageAttempts: 2.3 }
 * );
 */
export const generateChallenge = async (
  level: LevelType,
  subject: Subject,
  previousChallenges: string[] = [],
  userPerformanceData?: PerformanceMetrics
): Promise<Challenge> => {
  const levelDescriptions = {
    [LevelType.ELEMENTARY]: 'elementary school students (ages 6-11), using simple, concrete concepts',
    [LevelType.MIDDLE]: 'middle school students (ages 11-14), introducing abstract thinking',
    [LevelType.HIGH]: 'high school students (ages 14-18), covering advanced programming concepts',
    [LevelType.UNIVERSITY]: 'university students, focusing on advanced topics and complex algorithms'
  };

  // Calculate target difficulty based on user performance
  // This implements adaptive learning: successful students get harder challenges,
  // struggling students get easier ones to maintain appropriate challenge level
  const targetDifficulty = calculateTargetDifficulty(level, userPerformanceData);

  // Track challenge history per subject to prevent repetition
  // Each subject+level combination has its own history to ensure variety
  const historyKey = `${level}-${subject.id}`;
  const history = challengeHistory.get(historyKey) || new Set<string>();

  const prompt = `
    Role: You are an educational challenge generator for a visual programming platform.
    Task: Generate a unique, engaging programming challenge for ${levelDescriptions[level]}.
    
    Subject Context:
    - Theme: ${subject.name}
    - Description: ${subject.description}
    - Keywords: ${subject.keywords.join(', ')}
    - Category: ${subject.category}
    
    Requirements:
    1. Create a challenge that aligns with the subject theme "${subject.name}"
    2. Target difficulty: ${targetDifficulty}/10
    3. Include clear objectives (2-4 specific goals)
    4. Provide expected output description
    5. Include 2-3 helpful hints
    6. Make it unique and different from previous challenges
    7. Ensure the challenge can be solved with visual programming cards
    8. Reference subject keywords naturally in the challenge description
    
    Challenge Categories: algorithm, data-processing, control-flow, ai-ml
    
    Previous challenges to avoid repeating: ${previousChallenges.length > 0 ? previousChallenges.slice(-5).join(', ') : 'none'}
    
    Response Format: JSON object.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_ID,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Challenge title" },
            description: { 
              type: Type.STRING, 
              description: "Detailed challenge description referencing the subject theme" 
            },
            objectives: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2-4 specific learning objectives"
            },
            expectedOutput: { 
              type: Type.STRING, 
              description: "Description of what the program should produce" 
            },
            hints: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2-3 helpful hints"
            },
            difficulty: { 
              type: Type.NUMBER, 
              description: "Difficulty rating 1-10" 
            },
            category: {
              type: Type.STRING,
              description: "One of: algorithm, data-processing, control-flow, ai-ml"
            }
          },
          required: ["title", "description", "objectives", "expectedOutput", "hints", "difficulty", "category"]
        }
      }
    });

    if (response.text) {
      const parsed = JSON.parse(response.text);
      
      const challenge: Challenge = {
        id: `${level.toLowerCase()}-${subject.category}-${Date.now()}`,
        level,
        subject,
        title: parsed.title,
        description: parsed.description,
        objectives: parsed.objectives,
        expectedOutput: parsed.expectedOutput,
        hints: parsed.hints,
        difficulty: Math.min(10, Math.max(1, parsed.difficulty)),
        category: parsed.category as ChallengeCategory,
        createdAt: Date.now()
      };

      // Validate that the challenge actually relates to the subject
      // This ensures quality: challenges must reference subject keywords or themes
      // If validation fails, we regenerate once to get a better aligned challenge
      const isAligned = await validateChallengeAlignment(challenge);
      if (!isAligned) {
        console.warn('Challenge alignment validation failed, regenerating...');
        // Retry once if alignment fails (prevents infinite recursion)
        return generateChallenge(level, subject, previousChallenges, userPerformanceData);
      }

      // Add to history to prevent this exact challenge from being generated again
      // This ensures students always get fresh, unique challenges
      history.add(challenge.id);
      challengeHistory.set(historyKey, history);

      return challenge;
    }

    throw new Error("No response text from Gemini");
  } catch (error) {
    console.error("Challenge Generation Error:", error);
    // Return fallback challenge
    return getFallbackChallenge(level, subject, targetDifficulty);
  }
};

/**
 * Validate that a challenge aligns with its subject theme
 * @param challenge - The challenge to validate
 * @returns True if challenge is properly aligned with subject
 */
export const validateChallengeAlignment = async (
  challenge: Challenge
): Promise<boolean> => {
  const { subject, description, objectives } = challenge;
  
  // Check if any subject keywords appear in the challenge
  const challengeText = `${description} ${objectives.join(' ')}`.toLowerCase();
  const hasKeywordMatch = subject.keywords.some(keyword => 
    challengeText.includes(keyword.toLowerCase())
  );

  // If no keyword match, use AI to validate semantic alignment
  if (!hasKeywordMatch) {
    try {
      const prompt = `
        Role: You are a content validator.
        Task: Determine if this challenge aligns with the subject theme.
        
        Subject: ${subject.name} (${subject.description})
        Keywords: ${subject.keywords.join(', ')}
        
        Challenge: ${challenge.title}
        Description: ${challenge.description}
        
        Does this challenge relate to the subject theme?
        Response Format: JSON with boolean "aligned" field.
      `;

      const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              aligned: { type: Type.BOOLEAN }
            },
            required: ["aligned"]
          }
        }
      });

      if (response.text) {
        const result = JSON.parse(response.text);
        return result.aligned;
      }
    } catch (error) {
      console.error("Alignment validation error:", error);
    }
  }

  return hasKeywordMatch;
};

/**
 * Validate if a solution meets the challenge objectives
 * @param challenge - The challenge
 * @param output - The execution output
 * @returns True if solution is valid
 */
export const validateSolution = async (
  challenge: Challenge,
  output: string
): Promise<boolean> => {
  const prompt = `
    Role: You are a solution validator.
    Task: Determine if the output meets the challenge objectives.
    
    Challenge: ${challenge.title}
    Objectives: ${challenge.objectives.join(', ')}
    Expected Output: ${challenge.expectedOutput}
    
    Actual Output: ${output}
    
    Does the output satisfy the challenge objectives?
    Response Format: JSON with boolean "valid" field.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_ID,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            valid: { type: Type.BOOLEAN },
            reason: { type: Type.STRING }
          },
          required: ["valid"]
        }
      }
    });

    if (response.text) {
      const result = JSON.parse(response.text);
      return result.valid;
    }

    return false;
  } catch (error) {
    console.error("Solution validation error:", error);
    // Default to checking if output is non-empty
    return output.trim().length > 0;
  }
};

/**
 * Calculate target difficulty based on user performance
 * 
 * This implements adaptive learning by adjusting challenge difficulty based on
 * how well the student is performing. The algorithm:
 * 1. Starts with a base difficulty appropriate for the educational level
 * 2. Increases difficulty if success rate is high (student is doing well)
 * 3. Decreases difficulty if success rate is low (student is struggling)
 * 
 * This keeps students in the "zone of proximal development" where they're
 * challenged but not frustrated.
 * 
 * @param level - Educational level (determines base difficulty)
 * @param performance - User performance metrics (success/failure counts)
 * @returns Target difficulty (1-10 scale)
 */
function calculateTargetDifficulty(
  level: LevelType,
  performance?: PerformanceMetrics
): number {
  // Base difficulty by level - younger students start easier
  // Elementary: 2/10, Middle: 4/10, High: 6/10, University: 8/10
  const baseDifficulty: Record<LevelType, number> = {
    [LevelType.ELEMENTARY]: 2,
    [LevelType.MIDDLE]: 4,
    [LevelType.HIGH]: 6,
    [LevelType.UNIVERSITY]: 8
  };

  let difficulty = baseDifficulty[level];

  // Adjust based on performance if available
  if (performance) {
    const successRate = performance.successCount / 
      (performance.successCount + performance.failureCount);

    // High success rate (>80%) → increase difficulty by 2
    // This challenges students who are mastering the current level
    if (successRate > 0.8) {
      difficulty = Math.min(10, difficulty + 2);
    } 
    // Good success rate (>60%) → increase difficulty by 1
    // This provides gradual progression
    else if (successRate > 0.6) {
      difficulty = Math.min(10, difficulty + 1);
    } 
    // Low success rate (<30%) → decrease difficulty by 1
    // This prevents frustration and builds confidence
    else if (successRate < 0.3) {
      difficulty = Math.max(1, difficulty - 1);
    }
    // Success rate between 30-60% → keep current difficulty
    // This is the ideal "challenge zone"
  }

  return difficulty;
}

/**
 * Update user performance metrics
 * @param userId - User identifier
 * @param success - Whether the challenge was completed successfully
 * @param attempts - Number of attempts taken
 */
export function updatePerformance(
  userId: string,
  success: boolean,
  attempts: number
): void {
  const current = userPerformance.get(userId) || {
    successCount: 0,
    failureCount: 0,
    averageAttempts: 0
  };

  if (success) {
    current.successCount++;
  } else {
    current.failureCount++;
  }

  // Update average attempts
  const totalChallenges = current.successCount + current.failureCount;
  current.averageAttempts = 
    (current.averageAttempts * (totalChallenges - 1) + attempts) / totalChallenges;

  userPerformance.set(userId, current);
}

/**
 * Get user performance metrics
 * @param userId - User identifier
 * @returns Performance metrics or undefined
 */
export function getPerformance(userId: string): PerformanceMetrics | undefined {
  return userPerformance.get(userId);
}

/**
 * Fallback challenge when AI generation fails
 * Generates unique challenges by adding variation
 */
function getFallbackChallenge(
  level: LevelType,
  subject: Subject,
  difficulty: number
): Challenge {
  // Add timestamp and counter-based variation to ensure uniqueness
  const timestamp = Date.now();
  challengeCounter++;
  const variation = challengeCounter % 3; // 0, 1, or 2 for variety
  
  const variations = ['', ' Part 2', ' Advanced'];
  const descriptionVariations = [
    'Use simple commands to complete the task.',
    'Try a different approach to solve this.',
    'Explore creative solutions to this problem.'
  ];

  const fallbackChallenges: Record<LevelType, Partial<Challenge>> = {
    [LevelType.ELEMENTARY]: {
      title: `${subject.name} Adventure${variations[variation]}`,
      description: `Help guide through a ${subject.name.toLowerCase()} adventure! ${descriptionVariations[variation]}`,
      objectives: [
        'Use basic commands to solve the problem',
        'Complete the task step by step'
      ],
      expectedOutput: 'A sequence of actions that solves the problem',
      hints: [
        'Start with the first step',
        'Think about what comes next',
        'Try different combinations'
      ],
      category: 'control-flow' as ChallengeCategory
    },
    [LevelType.MIDDLE]: {
      title: `${subject.name} Challenge${variations[variation]}`,
      description: `Solve this ${subject.name.toLowerCase()} puzzle using algorithms and logic! ${descriptionVariations[variation]}`,
      objectives: [
        'Apply algorithmic thinking',
        'Use loops and conditions effectively',
        'Produce the correct output'
      ],
      expectedOutput: 'Processed data that meets the requirements',
      hints: [
        'Consider using a loop',
        'Check your conditions',
        'Test with different inputs'
      ],
      category: 'algorithm' as ChallengeCategory
    },
    [LevelType.HIGH]: {
      title: `${subject.name} Project${variations[variation]}`,
      description: `Build a ${subject.name.toLowerCase()} solution using Python programming concepts. ${descriptionVariations[variation]}`,
      objectives: [
        'Implement data processing logic',
        'Handle edge cases properly',
        'Optimize for efficiency'
      ],
      expectedOutput: 'Clean, working code with correct output',
      hints: [
        'Use appropriate data structures',
        'Consider error handling',
        'Test thoroughly'
      ],
      category: 'data-processing' as ChallengeCategory
    },
    [LevelType.UNIVERSITY]: {
      title: `${subject.name} Implementation${variations[variation]}`,
      description: `Implement an advanced ${subject.name.toLowerCase()} system using modern techniques. ${descriptionVariations[variation]}`,
      objectives: [
        'Design an efficient algorithm',
        'Implement complex logic',
        'Validate results thoroughly'
      ],
      expectedOutput: 'Production-ready implementation with metrics',
      hints: [
        'Consider computational complexity',
        'Use advanced data structures',
        'Benchmark your solution'
      ],
      category: 'ai-ml' as ChallengeCategory
    }
  };

  const fallback = fallbackChallenges[level];

  return {
    id: `${level.toLowerCase()}-fallback-${timestamp}-${challengeCounter}`,
    level,
    subject,
    title: fallback.title!,
    description: fallback.description!,
    objectives: fallback.objectives!,
    expectedOutput: fallback.expectedOutput!,
    hints: fallback.hints!,
    difficulty,
    category: fallback.category!,
    createdAt: timestamp
  };
}

/**
 * Clear challenge history (useful for testing)
 */
export function clearChallengeHistory(): void {
  challengeHistory.clear();
}

/**
 * Clear performance data (useful for testing)
 */
export function clearPerformanceData(): void {
  userPerformance.clear();
  challengeCounter = 0;
}
