import { GoogleGenAI, Type } from "@google/genai";
import { LevelType, CardData, CardCategory, DeckCard } from '../types';
import { Subject } from './subjectGenerator';
import { Challenge } from './challengeGenerator';
import { cache } from '../utils/cache';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_API_KEY || import.meta.env.VITE_GEMINI_API_KEY });
const MODEL_ID = 'gemini-2.5-flash';

export interface DynamicCardLibrary {
  requiredCards: CardData[];
  optionalCards: CardData[];
  advancedCards: CardData[];
}

/**
 * Generate a subject-specific card library for a challenge
 * 
 * This function creates a dynamic set of programming cards tailored to:
 * - The specific challenge objectives
 * - The subject theme (e.g., music cards for Music subject)
 * - The educational level
 * 
 * Cards are categorized into three groups:
 * - Required: Essential cards needed to solve the challenge (4-6 cards)
 * - Optional: Alternative approaches or helpful additions (3-5 cards)
 * - Advanced: For creative or optimized solutions (2-3 cards)
 * 
 * This categorization helps students understand which cards are essential
 * and which provide additional capabilities for exploration.
 * 
 * @param challenge - The challenge to generate cards for (contains objectives)
 * @param subject - The subject theme (determines card theming)
 * @param level - Educational level (determines card complexity)
 * @returns DynamicCardLibrary with categorized cards
 * 
 * @example
 * const library = await generateLibrary(musicChallenge, musicSubject, LevelType.MIDDLE);
 * // Returns music-themed cards like "Play Note", "Create Melody", "Adjust Volume"
 */
export const generateLibrary = async (
  challenge: Challenge,
  subject: Subject,
  level: LevelType
): Promise<DynamicCardLibrary> => {
  // Check cache first - libraries are cached per challenge
  // This is safe because the library is deterministic for a given challenge
  const cacheKey = `library-${challenge.id}`;
  const cached = cache.get<DynamicCardLibrary>(cacheKey);
  if (cached) {
    console.log('Using cached library for challenge', challenge.id);
    return cached;
  }

  const levelDescriptions = {
    [LevelType.ELEMENTARY]: 'elementary school students (ages 6-11), using simple, visual cards',
    [LevelType.MIDDLE]: 'middle school students (ages 11-14), introducing more complex operations',
    [LevelType.HIGH]: 'high school students (ages 14-18), covering advanced programming concepts',
    [LevelType.UNIVERSITY]: 'university students, focusing on advanced algorithms and AI operations'
  };

  const prompt = `
    Role: You are a card library generator for a visual programming platform.
    Task: Generate a set of programming cards that match the subject theme and can solve the challenge.
    
    Subject: ${subject.name} (${subject.description})
    Keywords: ${subject.keywords.join(', ')}
    
    Challenge: ${challenge.title}
    Description: ${challenge.description}
    Objectives: ${challenge.objectives.join(', ')}
    
    Level: ${levelDescriptions[level]}
    
    Requirements:
    1. Generate 4-6 REQUIRED cards that are essential to solve the challenge
    2. Generate 3-5 OPTIONAL cards that provide alternative approaches
    3. Generate 2-3 ADVANCED cards for creative or optimized solutions
    4. All cards must match the subject theme (e.g., music-themed cards for Music subject)
    5. Card titles should be 2-4 words, clear and concise
    6. Use appropriate emojis as icons that match the subject theme
    7. Descriptions should be under 50 characters
    8. Complexity rating 1-5 (1=simple, 5=complex)
    9. Include codeTemplate hints for AI code generation
    
    Card Categories: INPUT, PROCESS, OUTPUT, CONTROL, DATA, AI
    
    Response Format: JSON object with requiredCards, optionalCards, and advancedCards arrays.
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
            requiredCards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  icon: { type: Type.STRING },
                  description: { type: Type.STRING },
                  type: { type: Type.STRING },
                  complexity: { type: Type.NUMBER },
                  codeTemplate: { type: Type.STRING }
                },
                required: ["title", "icon", "description", "type", "complexity"]
              }
            },
            optionalCards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  icon: { type: Type.STRING },
                  description: { type: Type.STRING },
                  type: { type: Type.STRING },
                  complexity: { type: Type.NUMBER },
                  codeTemplate: { type: Type.STRING }
                },
                required: ["title", "icon", "description", "type", "complexity"]
              }
            },
            advancedCards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  icon: { type: Type.STRING },
                  description: { type: Type.STRING },
                  type: { type: Type.STRING },
                  complexity: { type: Type.NUMBER },
                  codeTemplate: { type: Type.STRING }
                },
                required: ["title", "icon", "description", "type", "complexity"]
              }
            }
          },
          required: ["requiredCards", "optionalCards", "advancedCards"]
        }
      }
    });

    if (response.text) {
      const parsed = JSON.parse(response.text);
      
      const library: DynamicCardLibrary = {
        requiredCards: parsed.requiredCards.map((card: any, index: number) => 
          mapToCardData(card, `${challenge.id}-required-${index}`, subject)
        ),
        optionalCards: parsed.optionalCards.map((card: any, index: number) => 
          mapToCardData(card, `${challenge.id}-optional-${index}`, subject)
        ),
        advancedCards: parsed.advancedCards.map((card: any, index: number) => 
          mapToCardData(card, `${challenge.id}-advanced-${index}`, subject)
        )
      };

      // Cache the library for 15 minutes
      cache.set(cacheKey, library, 15 * 60 * 1000);

      return library;
    }

    throw new Error("No response text from Gemini");
  } catch (error) {
    console.error("Card Library Generation Error:", error);
    // Return fallback library
    return getFallbackLibrary(challenge, subject, level);
  }
};

/**
 * Suggest the next card to add based on current deck and challenge
 * 
 * This function provides intelligent card suggestions by analyzing:
 * - What cards are already in the deck
 * - What the challenge objectives require
 * - What card types are missing
 * - The logical flow of the program
 * 
 * The AI considers the current deck composition and suggests the most
 * helpful next card to add, guiding students toward a solution without
 * giving away the answer.
 * 
 * @param deck - Current deck of cards (what the student has built so far)
 * @param challenge - The challenge being solved (provides context)
 * @returns Suggested CardData (the most helpful next card to add)
 * 
 * @example
 * const suggestion = await suggestNextCard(
 *   [inputCard, processCard],
 *   sortingChallenge
 * );
 * // Might suggest an OUTPUT card to display the sorted results
 */
export const suggestNextCard = async (
  deck: DeckCard[],
  challenge: Challenge
): Promise<CardData> => {
  // Generate library for the challenge to get all available cards
  const library = await generateLibrary(challenge, challenge.subject, challenge.level);
  
  // Combine all card categories into a single pool
  const allCards = [
    ...library.requiredCards,
    ...library.optionalCards,
    ...library.advancedCards
  ];

  // Filter out cards already in deck - we only suggest cards they don't have
  // This prevents suggesting duplicate cards
  const availableCards = allCards.filter(card => 
    !deck.some(deckCard => deckCard.id === card.id)
  );

  if (availableCards.length === 0) {
    throw new Error('No cards available to suggest');
  }

  // Analyze deck to suggest complementary card
  const deckCardTypes = deck.map(card => card.type);
  const deckComplexity = deck.reduce((sum, card) => sum + card.complexity, 0) / (deck.length || 1);

  const prompt = `
    Role: You are a card suggestion assistant.
    Task: Suggest the most helpful next card based on the current deck.
    
    Challenge: ${challenge.title}
    Objectives: ${challenge.objectives.join(', ')}
    
    Current Deck (${deck.length} cards):
    ${deck.map(card => `- ${card.title} (${card.type})`).join('\n')}
    
    Available Cards:
    ${availableCards.map((card, i) => `${i}: ${card.title} (${card.type}, complexity ${card.complexity})`).join('\n')}
    
    Which card index would be most helpful to add next?
    Consider: missing card types, challenge objectives, logical flow.
    
    Response Format: JSON with cardIndex (number).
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
            cardIndex: { type: Type.NUMBER },
            reason: { type: Type.STRING }
          },
          required: ["cardIndex"]
        }
      }
    });

    if (response.text) {
      const result = JSON.parse(response.text);
      const index = Math.max(0, Math.min(result.cardIndex, availableCards.length - 1));
      return availableCards[index];
    }

    throw new Error("No response text from Gemini");
  } catch (error) {
    console.error("Card Suggestion Error:", error);
    // Fallback: suggest first available required card, or any available card
    const requiredAvailable = availableCards.filter(card => 
      library.requiredCards.some(req => req.id === card.id)
    );
    return requiredAvailable.length > 0 ? requiredAvailable[0] : availableCards[0];
  }
};

/**
 * Highlight cards that could help progress toward the solution
 * @param deck - Current deck of cards
 * @param challenge - The challenge being solved
 * @returns Array of card IDs to highlight
 */
export const highlightRelevantCards = async (
  deck: DeckCard[],
  challenge: Challenge
): Promise<string[]> => {
  // Generate library for the challenge
  const library = await generateLibrary(challenge, challenge.subject, challenge.level);
  
  // Get all available cards
  const allCards = [
    ...library.requiredCards,
    ...library.optionalCards,
    ...library.advancedCards
  ];

  // Filter out cards already in deck
  const availableCards = allCards.filter(card => 
    !deck.some(deckCard => deckCard.id === card.id)
  );

  if (availableCards.length === 0) {
    return [];
  }

  const prompt = `
    Role: You are a hint system for a visual programming platform.
    Task: Identify which available cards would be most helpful for solving the challenge.
    
    Challenge: ${challenge.title}
    Objectives: ${challenge.objectives.join(', ')}
    
    Current Deck (${deck.length} cards):
    ${deck.map(card => `- ${card.title} (${card.type})`).join('\n')}
    
    Available Cards:
    ${availableCards.map((card, i) => `${i}: ${card.title} (${card.type})`).join('\n')}
    
    Which card indices (0-${availableCards.length - 1}) would be most helpful? Return 1-3 indices.
    
    Response Format: JSON with cardIndices array.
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
            cardIndices: {
              type: Type.ARRAY,
              items: { type: Type.NUMBER }
            }
          },
          required: ["cardIndices"]
        }
      }
    });

    if (response.text) {
      const result = JSON.parse(response.text);
      const indices = result.cardIndices
        .map((idx: number) => Math.max(0, Math.min(idx, availableCards.length - 1)))
        .slice(0, 3); // Limit to 3 highlights
      
      return indices.map((idx: number) => availableCards[idx].id);
    }

    throw new Error("No response text from Gemini");
  } catch (error) {
    console.error("Card Highlighting Error:", error);
    // Fallback: highlight required cards
    return library.requiredCards
      .filter(card => !deck.some(deckCard => deckCard.id === card.id))
      .slice(0, 3)
      .map(card => card.id);
  }
};

/**
 * Map AI response to CardData interface
 */
function mapToCardData(aiCard: any, id: string, subject: Subject): CardData {
  // Validate and map card type
  const validTypes = Object.values(CardCategory);
  let cardType = CardCategory.PROCESS; // default
  
  if (validTypes.includes(aiCard.type as CardCategory)) {
    cardType = aiCard.type as CardCategory;
  }

  return {
    id,
    type: cardType,
    title: aiCard.title,
    icon: aiCard.icon,
    description: aiCard.description,
    complexity: Math.max(1, Math.min(5, aiCard.complexity)),
    codeTemplate: aiCard.codeTemplate
  };
}

/**
 * Fallback library when AI generation fails
 */
function getFallbackLibrary(
  challenge: Challenge,
  subject: Subject,
  level: LevelType
): DynamicCardLibrary {
  const baseId = `${challenge.id}-fallback`;
  
  return {
    requiredCards: [
      {
        id: `${baseId}-req-1`,
        type: CardCategory.INPUT,
        title: 'Get Input',
        icon: '📥',
        description: 'Read input data',
        complexity: 1,
        codeTemplate: 'input()'
      },
      {
        id: `${baseId}-req-2`,
        type: CardCategory.PROCESS,
        title: 'Process Data',
        icon: '⚙️',
        description: 'Transform the data',
        complexity: 2,
        codeTemplate: 'process(data)'
      },
      {
        id: `${baseId}-req-3`,
        type: CardCategory.OUTPUT,
        title: 'Show Output',
        icon: '📤',
        description: 'Display results',
        complexity: 1,
        codeTemplate: 'print(result)'
      },
      {
        id: `${baseId}-req-4`,
        type: CardCategory.CONTROL,
        title: 'Loop',
        icon: '🔄',
        description: 'Repeat actions',
        complexity: 2,
        codeTemplate: 'for item in items:'
      }
    ],
    optionalCards: [
      {
        id: `${baseId}-opt-1`,
        type: CardCategory.CONTROL,
        title: 'If Condition',
        icon: '❓',
        description: 'Make decisions',
        complexity: 2,
        codeTemplate: 'if condition:'
      },
      {
        id: `${baseId}-opt-2`,
        type: CardCategory.DATA,
        title: 'Store Data',
        icon: '💾',
        description: 'Save information',
        complexity: 2,
        codeTemplate: 'variable = value'
      },
      {
        id: `${baseId}-opt-3`,
        type: CardCategory.PROCESS,
        title: 'Calculate',
        icon: '🧮',
        description: 'Do math operations',
        complexity: 2,
        codeTemplate: 'result = a + b'
      }
    ],
    advancedCards: [
      {
        id: `${baseId}-adv-1`,
        type: CardCategory.DATA,
        title: 'List Operations',
        icon: '📋',
        description: 'Work with lists',
        complexity: 3,
        codeTemplate: 'list.append(item)'
      },
      {
        id: `${baseId}-adv-2`,
        type: CardCategory.AI,
        title: 'Smart Function',
        icon: '🤖',
        description: 'Advanced processing',
        complexity: 4,
        codeTemplate: 'advanced_function()'
      }
    ]
  };
}
