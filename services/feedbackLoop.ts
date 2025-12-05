import { GoogleGenAI, Type } from "@google/genai";
import { Challenge } from './challengeGenerator';
import { DeckCard, ExecutionResult, FeedbackAnalysis, LevelType } from '../types';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_API_KEY || import.meta.env.VITE_GEMINI_API_KEY });
const MODEL_ID = 'gemini-2.5-flash';

/**
 * Analyzes a solution by comparing execution results against challenge objectives
 * Provides intelligent, educational feedback with specific guidance
 * 
 * @param challenge - The challenge being attempted
 * @param executionResult - The result from code execution
 * @param deck - The card sequence used by the student
 * @returns FeedbackAnalysis with feedback, suggestions, and encouragement
 * 
 * **Validates: Requirements 3.1, 3.2, 3.3, 3.4**
 */
export async function analyzeSolution(
  challenge: Challenge,
  executionResult: ExecutionResult,
  deck: DeckCard[]
): Promise<FeedbackAnalysis> {
  const cardSequence = deck.map(c => c.title).join(' -> ');
  
  // Determine the educational level for appropriate language
  const levelContext = getLevelContext(challenge.level);
  
  const prompt = `
    Role: You are an encouraging educational AI providing feedback to ${levelContext}.
    Task: Analyze the student's programming solution and provide specific, actionable feedback.
    
    Challenge Context:
    - Title: ${challenge.title}
    - Description: ${challenge.description}
    - Objectives: ${challenge.objectives.join('; ')}
    - Expected Output: ${challenge.expectedOutput}
    
    Student's Solution:
    - Card Sequence: ${cardSequence}
    - Generated Code: ${executionResult.code}
    - Execution Success: ${executionResult.success}
    - Output: ${executionResult.output || '(no output)'}
    - Error: ${executionResult.error || '(no error)'}
    - Execution Time: ${executionResult.executionTime || 0}ms
    
    Requirements:
    1. Provide specific feedback that references the student's card sequence or execution output
    2. If there's an error, explain what went wrong in simple terms and suggest corrections
    3. If output is incorrect, explain the discrepancy and suggest improvements
    4. If successful, provide encouraging feedback and suggest next steps
    5. Always maintain an encouraging, supportive tone
    6. Provide 2-4 specific suggestions
    7. Provide 1-3 actionable next steps
    8. Include encouraging words that celebrate effort and learning
    
    Response Format: JSON object with feedback, suggestions array, nextSteps array, and encouragement.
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
            feedback: { 
              type: Type.STRING, 
              description: "Main feedback message referencing specific aspects of the solution" 
            },
            suggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2-4 specific, actionable suggestions"
            },
            nextSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "1-3 actionable next steps"
            },
            encouragement: {
              type: Type.STRING,
              description: "Encouraging message celebrating effort and learning"
            }
          },
          required: ["feedback", "suggestions", "nextSteps", "encouragement"]
        }
      }
    });

    if (response.text) {
      const parsed = JSON.parse(response.text);
      
      return {
        success: executionResult.success && !executionResult.error,
        feedback: parsed.feedback,
        suggestions: parsed.suggestions,
        nextSteps: parsed.nextSteps,
        encouragement: parsed.encouragement
      };
    }

    throw new Error("No response text from Gemini");
  } catch (error) {
    console.error("Feedback analysis error:", error);
    // Return fallback feedback
    return getFallbackFeedback(challenge, executionResult, deck);
  }
}

/**
 * Provides a hint for students who are stuck on a challenge
 * Offers progressive guidance without giving away the complete solution
 * 
 * @param challenge - The challenge the student is working on
 * @param currentDeck - The current card sequence
 * @returns A helpful hint
 * 
 * **Validates: Requirements 3.5**
 */
export async function provideHint(
  challenge: Challenge,
  currentDeck: DeckCard[]
): Promise<string> {
  const cardSequence = currentDeck.length > 0 
    ? currentDeck.map(c => c.title).join(' -> ')
    : '(empty deck)';
  
  const levelContext = getLevelContext(challenge.level);
  
  // Use challenge hints if available
  const challengeHints = challenge.hints && challenge.hints.length > 0
    ? `Available hints: ${challenge.hints.join('; ')}`
    : '';
  
  const prompt = `
    Role: You are a helpful tutor providing hints to ${levelContext}.
    Task: Provide ONE helpful hint for the student who is stuck on this challenge.
    
    Challenge:
    - Title: ${challenge.title}
    - Objectives: ${challenge.objectives.join('; ')}
    - Expected Output: ${challenge.expectedOutput}
    ${challengeHints}
    
    Current Progress:
    - Card Sequence: ${cardSequence}
    
    Requirements:
    1. Provide a single, specific hint that guides without giving away the solution
    2. Reference what they have so far if they've started
    3. Suggest a next step or card type to consider
    4. Keep it encouraging and supportive
    5. Use age-appropriate language
    
    Response Format: JSON with a single "hint" field.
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
            hint: { type: Type.STRING, description: "A helpful hint" }
          },
          required: ["hint"]
        }
      }
    });

    if (response.text) {
      const result = JSON.parse(response.text);
      return result.hint;
    }

    throw new Error("No response text from Gemini");
  } catch (error) {
    console.error("Hint generation error:", error);
    // Return fallback hint
    return getFallbackHint(challenge, currentDeck);
  }
}

/**
 * Get level-appropriate context description
 */
function getLevelContext(level: LevelType): string {
  const contexts: Record<LevelType, string> = {
    [LevelType.ELEMENTARY]: 'elementary school students (ages 6-11)',
    [LevelType.MIDDLE]: 'middle school students (ages 11-14)',
    [LevelType.HIGH]: 'high school students (ages 14-18)',
    [LevelType.UNIVERSITY]: 'university students'
  };
  return contexts[level];
}

/**
 * Fallback feedback when AI generation fails
 */
function getFallbackFeedback(
  challenge: Challenge,
  executionResult: ExecutionResult,
  deck: DeckCard[]
): FeedbackAnalysis {
  const success = executionResult.success && !executionResult.error;
  
  if (success) {
    return {
      success: true,
      feedback: `Great work! Your program ran successfully and produced output. Your card sequence (${deck.map(c => c.title).join(' -> ')}) executed without errors.`,
      suggestions: [
        'Review your output to ensure it meets all challenge objectives',
        'Consider if there are more efficient ways to solve this',
        'Try experimenting with different card combinations'
      ],
      nextSteps: [
        'Verify your output matches the expected result',
        'Move on to the next challenge when ready'
      ],
      encouragement: 'Excellent progress! You\'re building strong programming skills.'
    };
  } else if (executionResult.error) {
    return {
      success: false,
      feedback: `Your program encountered an error: "${executionResult.error}". This is a normal part of programming - debugging helps us learn!`,
      suggestions: [
        'Check your card sequence for logical errors',
        'Review the error message for clues about what went wrong',
        'Try removing the last card and running again to isolate the issue',
        'Make sure your cards are in the right order'
      ],
      nextSteps: [
        'Fix the error and try running again',
        'Use the hints if you need guidance'
      ],
      encouragement: 'Don\'t give up! Every error is a learning opportunity.'
    };
  } else {
    return {
      success: false,
      feedback: `Your program ran but didn't produce the expected output. The challenge requires: ${challenge.expectedOutput}`,
      suggestions: [
        'Compare your output with the expected output',
        'Check if you\'re missing any required cards',
        'Review the challenge objectives',
        'Try adding cards to process or transform the data'
      ],
      nextSteps: [
        'Adjust your card sequence to match the objectives',
        'Run the program again to test your changes'
      ],
      encouragement: 'You\'re on the right track! Keep refining your solution.'
    };
  }
}

/**
 * Fallback hint when AI generation fails
 */
function getFallbackHint(
  challenge: Challenge,
  currentDeck: DeckCard[]
): string {
  // Use challenge hints if available
  if (challenge.hints && challenge.hints.length > 0) {
    return challenge.hints[0];
  }
  
  if (currentDeck.length === 0) {
    return 'Start by adding a card that handles input or data. What does the challenge need you to work with?';
  }
  
  if (currentDeck.length < 3) {
    return 'Think about what needs to happen next. Do you need to process the data, add control flow, or produce output?';
  }
  
  return 'Review the challenge objectives. Which objective haven\'t you addressed yet? Try adding cards that help with that goal.';
}
