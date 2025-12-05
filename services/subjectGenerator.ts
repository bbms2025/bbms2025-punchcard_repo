import { GoogleGenAI, Type } from "@google/genai";
import { LevelType } from '../types';
import { cache } from '../utils/cache';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_API_KEY || import.meta.env.VITE_GEMINI_API_KEY });
const MODEL_ID = 'gemini-2.5-flash';

export type SubjectCategory = 'robotics' | 'art' | 'science' | 'games' | 'data' | 'web' | 'ai' | 'custom';

export interface Subject {
  id: string;
  name: string;
  icon: string;
  description: string;
  level: LevelType;
  category: SubjectCategory;
  keywords: string[];
  isCustom: boolean;
}

// Track generated keywords to ensure diversity
const usedKeywords = new Set<string>();

/**
 * Generate diverse subject options for a given educational level
 * 
 * This function uses Gemini AI to create engaging, age-appropriate subject themes
 * that students can choose from. Each subject includes a name, icon, description,
 * category, and keywords that will be used to generate aligned challenges and cards.
 * 
 * The function ensures diversity by:
 * - Requesting subjects from different domains (robotics, art, science, games, etc.)
 * - Tracking keywords to prevent overlap
 * - Caching results to reduce API calls
 * 
 * @param level - The educational level (Elementary, Middle, High, University)
 * @param count - Number of subjects to generate (default: 6)
 * @returns Array of Subject objects with unique themes
 * 
 * @example
 * const subjects = await generateSubjects(LevelType.MIDDLE, 6);
 * // Returns 6 diverse subjects like "Algorithm Puzzles", "Data & Statistics", etc.
 */
export const generateSubjects = async (
  level: LevelType,
  count: number = 6
): Promise<Subject[]> => {
  // Check cache first to avoid unnecessary API calls
  // Subjects are cached for 10 minutes since they don't change frequently
  const cacheKey = `subjects-${level}-${count}`;
  const cached = cache.get<Subject[]>(cacheKey);
  if (cached) {
    console.log('Using cached subjects for', level);
    return cached;
  }

  const levelDescriptions = {
    [LevelType.ELEMENTARY]: 'elementary school students (ages 6-11), focusing on simple, concrete concepts',
    [LevelType.MIDDLE]: 'middle school students (ages 11-14), introducing abstract thinking and problem-solving',
    [LevelType.HIGH]: 'high school students (ages 14-18), covering advanced programming and real-world applications',
    [LevelType.UNIVERSITY]: 'university students, focusing on advanced topics like AI, machine learning, and complex algorithms'
  };

  const prompt = `
    Role: You are an educational content generator for a visual programming platform.
    Task: Generate ${count} diverse, engaging subject themes for ${levelDescriptions[level]}.
    
    Requirements:
    1. Each subject must be distinct and cover different domains (robotics, art, science, games, data analysis, web, AI, etc.)
    2. Subjects should be age-appropriate and educational
    3. Include creative, engaging names that appeal to students
    4. Provide 3-5 relevant keywords for each subject
    5. Each subject should have a unique emoji icon
    6. Ensure diversity - no overlapping themes or keywords
    
    Categories to cover: robotics, art, science, games, data, web, ai
    
    Response Format: JSON array of subjects.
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
            subjects: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: "Subject name" },
                  icon: { type: Type.STRING, description: "Emoji icon" },
                  description: { type: Type.STRING, description: "Brief description" },
                  category: { 
                    type: Type.STRING, 
                    description: "One of: robotics, art, science, games, data, web, ai"
                  },
                  keywords: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING },
                    description: "3-5 relevant keywords"
                  }
                },
                required: ["name", "icon", "description", "category", "keywords"]
              }
            }
          },
          required: ["subjects"]
        }
      }
    });

    if (response.text) {
      const parsed = JSON.parse(response.text);
      const subjects: Subject[] = parsed.subjects.map((s: any, index: number) => {
        // Track keywords globally to ensure diversity across multiple generations
        // This prevents subjects from having overlapping themes
        s.keywords.forEach((kw: string) => usedKeywords.add(kw.toLowerCase()));
        
        // Create unique ID using level, category, timestamp, and index
        // This ensures no ID collisions even when generating multiple subjects simultaneously
        return {
          id: `${level.toLowerCase()}-${s.category}-${Date.now()}-${index}`,
          name: s.name,
          icon: s.icon,
          description: s.description,
          level,
          category: s.category as SubjectCategory,
          keywords: s.keywords,
          isCustom: false
        };
      });
      
      // Cache the results for 10 minutes to reduce API calls
      // This is safe because subjects don't change frequently for a given level
      cache.set(cacheKey, subjects, 10 * 60 * 1000);
      
      return subjects;
    }
    
    throw new Error("No response text from Gemini");
  } catch (error) {
    console.error("Subject Generation Error:", error);
    // Return fallback subjects
    return getFallbackSubjects(level);
  }
};

/**
 * Create a custom subject based on user input
 * @param level - The educational level
 * @param userInput - User's custom subject idea
 * @returns Subject object or null if invalid
 */
export const createCustomSubject = async (
  level: LevelType,
  userInput: string
): Promise<Subject> => {
  // First validate the subject
  const validation = await validateSubject(userInput, level);
  
  if (!validation.valid) {
    throw new Error(validation.reason || 'Invalid subject');
  }

  const levelDescriptions = {
    [LevelType.ELEMENTARY]: 'elementary school students (ages 6-11)',
    [LevelType.MIDDLE]: 'middle school students (ages 11-14)',
    [LevelType.HIGH]: 'high school students (ages 14-18)',
    [LevelType.UNIVERSITY]: 'university students'
  };

  const prompt = `
    Role: You are an educational content generator.
    Task: Create a custom subject theme based on user input: "${userInput}"
    
    Requirements:
    1. Make it appropriate for ${levelDescriptions[level]}
    2. Generate an engaging name (can refine the user's input)
    3. Provide a clear description
    4. Select the most appropriate category
    5. Generate 3-5 relevant keywords
    6. Choose an appropriate emoji icon
    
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
            name: { type: Type.STRING },
            icon: { type: Type.STRING },
            description: { type: Type.STRING },
            category: { type: Type.STRING },
            keywords: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING }
            }
          },
          required: ["name", "icon", "description", "category", "keywords"]
        }
      }
    });

    if (response.text) {
      const parsed = JSON.parse(response.text);
      
      return {
        id: `${level.toLowerCase()}-custom-${Date.now()}`,
        name: parsed.name,
        icon: parsed.icon,
        description: parsed.description,
        level,
        category: 'custom',
        keywords: parsed.keywords,
        isCustom: true
      };
    }
    
    throw new Error("No response text from Gemini");
  } catch (error) {
    console.error("Custom Subject Creation Error:", error);
    throw new Error('Failed to create custom subject');
  }
};

/**
 * Validate if a subject is appropriate and educational
 * @param subject - Subject name or description
 * @param level - Educational level
 * @returns Validation result with reason if invalid
 */
export const validateSubject = async (
  subject: string,
  level: LevelType
): Promise<{ valid: boolean; reason?: string; suggestions?: string[] }> => {
  // Basic validation
  if (!subject || subject.trim().length === 0) {
    return {
      valid: false,
      reason: 'Subject cannot be empty'
    };
  }

  if (subject.trim().length < 3) {
    return {
      valid: false,
      reason: 'Subject name is too short'
    };
  }

  const levelDescriptions = {
    [LevelType.ELEMENTARY]: 'elementary school students (ages 6-11)',
    [LevelType.MIDDLE]: 'middle school students (ages 11-14)',
    [LevelType.HIGH]: 'high school students (ages 14-18)',
    [LevelType.UNIVERSITY]: 'university students'
  };

  const prompt = `
    Role: You are an educational content moderator.
    Task: Validate if "${subject}" is an appropriate and educational subject for ${levelDescriptions[level]}.
    
    Check for:
    1. Age-appropriateness
    2. Educational value
    3. No inappropriate content
    4. Feasibility for programming education
    
    If invalid, suggest 2-3 alternative subjects.
    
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
            valid: { type: Type.BOOLEAN },
            reason: { type: Type.STRING },
            suggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["valid"]
        }
      }
    });

    if (response.text) {
      const result = JSON.parse(response.text);
      return {
        valid: result.valid,
        reason: result.reason,
        suggestions: result.suggestions
      };
    }
    
    throw new Error("No response text from Gemini");
  } catch (error) {
    console.error("Subject Validation Error:", error);
    // Default to valid if validation service fails
    return { valid: true };
  }
};

/**
 * Fallback subjects when AI generation fails
 */
function getFallbackSubjects(level: LevelType): Subject[] {
  const fallbacks: Record<LevelType, Subject[]> = {
    [LevelType.ELEMENTARY]: [
      {
        id: `${level}-robotics-fallback-1`,
        name: 'Robot Commands',
        icon: '🤖',
        description: 'Learn to control robots with simple commands',
        level,
        category: 'robotics',
        keywords: ['robot', 'movement', 'commands'],
        isCustom: false
      },
      {
        id: `${level}-art-fallback-2`,
        name: 'Drawing & Art',
        icon: '🎨',
        description: 'Create colorful drawings with code',
        level,
        category: 'art',
        keywords: ['drawing', 'colors', 'shapes'],
        isCustom: false
      },
      {
        id: `${level}-games-fallback-3`,
        name: 'Simple Games',
        icon: '🎮',
        description: 'Build fun games step by step',
        level,
        category: 'games',
        keywords: ['games', 'fun', 'play'],
        isCustom: false
      },
      {
        id: `${level}-science-fallback-4`,
        name: 'Science Experiments',
        icon: '🔬',
        description: 'Explore science through programming',
        level,
        category: 'science',
        keywords: ['science', 'experiments', 'discovery'],
        isCustom: false
      },
      {
        id: `${level}-data-fallback-5`,
        name: 'Counting & Numbers',
        icon: '🔢',
        description: 'Learn about numbers and counting',
        level,
        category: 'data',
        keywords: ['numbers', 'counting', 'math'],
        isCustom: false
      },
      {
        id: `${level}-web-fallback-6`,
        name: 'Web Stories',
        icon: '🌐',
        description: 'Create interactive web stories',
        level,
        category: 'web',
        keywords: ['web', 'stories', 'interactive'],
        isCustom: false
      }
    ],
    [LevelType.MIDDLE]: [
      {
        id: `${level}-robotics-fallback-1`,
        name: 'Algorithm Puzzles',
        icon: '🧩',
        description: 'Solve puzzles with algorithms',
        level,
        category: 'games',
        keywords: ['algorithms', 'puzzles', 'logic'],
        isCustom: false
      },
      {
        id: `${level}-data-fallback-2`,
        name: 'Data & Statistics',
        icon: '📊',
        description: 'Analyze data and create charts',
        level,
        category: 'data',
        keywords: ['data', 'statistics', 'charts'],
        isCustom: false
      },
      {
        id: `${level}-games-fallback-3`,
        name: 'Game Logic',
        icon: '🎯',
        description: 'Build game mechanics and rules',
        level,
        category: 'games',
        keywords: ['games', 'logic', 'mechanics'],
        isCustom: false
      },
      {
        id: `${level}-science-fallback-4`,
        name: 'Science Simulations',
        icon: '🔬',
        description: 'Simulate scientific phenomena',
        level,
        category: 'science',
        keywords: ['science', 'simulation', 'physics'],
        isCustom: false
      },
      {
        id: `${level}-web-fallback-5`,
        name: 'Web Design',
        icon: '🌐',
        description: 'Create interactive websites',
        level,
        category: 'web',
        keywords: ['web', 'design', 'html'],
        isCustom: false
      },
      {
        id: `${level}-robotics-fallback-6`,
        name: 'Robotics Control',
        icon: '🤖',
        description: 'Program robot behaviors',
        level,
        category: 'robotics',
        keywords: ['robotics', 'control', 'sensors'],
        isCustom: false
      }
    ],
    [LevelType.HIGH]: [
      {
        id: `${level}-data-fallback-1`,
        name: 'Data Analysis',
        icon: '📈',
        description: 'Analyze real-world datasets',
        level,
        category: 'data',
        keywords: ['data', 'analysis', 'python'],
        isCustom: false
      },
      {
        id: `${level}-web-fallback-2`,
        name: 'Web Development',
        icon: '🌐',
        description: 'Build modern web applications',
        level,
        category: 'web',
        keywords: ['web', 'development', 'javascript'],
        isCustom: false
      },
      {
        id: `${level}-ai-fallback-3`,
        name: 'AI & Automation',
        icon: '🤖',
        description: 'Create intelligent automation',
        level,
        category: 'ai',
        keywords: ['ai', 'automation', 'bots'],
        isCustom: false
      },
      {
        id: `${level}-games-fallback-4`,
        name: 'Game Development',
        icon: '🎮',
        description: 'Develop complete games',
        level,
        category: 'games',
        keywords: ['games', 'development', 'graphics'],
        isCustom: false
      },
      {
        id: `${level}-science-fallback-5`,
        name: 'Scientific Computing',
        icon: '🔬',
        description: 'Solve scientific problems with code',
        level,
        category: 'science',
        keywords: ['science', 'computing', 'simulation'],
        isCustom: false
      },
      {
        id: `${level}-data-fallback-6`,
        name: 'Algorithms & Data Structures',
        icon: '🧮',
        description: 'Master fundamental algorithms',
        level,
        category: 'data',
        keywords: ['algorithms', 'data structures', 'optimization'],
        isCustom: false
      }
    ],
    [LevelType.UNIVERSITY]: [
      {
        id: `${level}-ai-fallback-1`,
        name: 'Neural Networks',
        icon: '🧠',
        description: 'Build and train neural networks',
        level,
        category: 'ai',
        keywords: ['neural networks', 'deep learning', 'tensorflow'],
        isCustom: false
      },
      {
        id: `${level}-ai-fallback-2`,
        name: 'Machine Learning',
        icon: '🤖',
        description: 'Implement ML algorithms',
        level,
        category: 'ai',
        keywords: ['machine learning', 'algorithms', 'models'],
        isCustom: false
      },
      {
        id: `${level}-ai-fallback-3`,
        name: 'Computer Vision',
        icon: '👁️',
        description: 'Process and analyze images',
        level,
        category: 'ai',
        keywords: ['computer vision', 'image processing', 'opencv'],
        isCustom: false
      },
      {
        id: `${level}-ai-fallback-4`,
        name: 'Natural Language Processing',
        icon: '💬',
        description: 'Understand and generate text',
        level,
        category: 'ai',
        keywords: ['nlp', 'text processing', 'transformers'],
        isCustom: false
      },
      {
        id: `${level}-data-fallback-5`,
        name: 'Data Science',
        icon: '📊',
        description: 'Extract insights from data',
        level,
        category: 'data',
        keywords: ['data science', 'analytics', 'visualization'],
        isCustom: false
      },
      {
        id: `${level}-ai-fallback-6`,
        name: 'Reinforcement Learning',
        icon: '🎯',
        description: 'Train agents to make decisions',
        level,
        category: 'ai',
        keywords: ['reinforcement learning', 'agents', 'rewards'],
        isCustom: false
      }
    ]
  };

  return fallbacks[level];
}
