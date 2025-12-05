import { GoogleGenAI, Type } from "@google/genai";
import { DeckCard, ExecutionResult, LevelType } from '../types';
import { compileAndExecute } from './executionEngine';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_API_KEY || import.meta.env.VITE_GEMINI_API_KEY });

const MODEL_ID = 'gemini-2.5-flash';

/**
 * Main compilation function - now delegates to execution engine
 * @deprecated Use compileAndExecute from executionEngine directly
 */
export const compileDeck = async (
  deck: DeckCard[], 
  level: LevelType
): Promise<ExecutionResult> => {
  return compileAndExecute(deck, level);
};

export const suggestNextCard = async (
  deck: DeckCard[],
  level: LevelType
): Promise<{ title: string; reason: string }> => {
  const cardSequence = deck.map(c => c.title).join(' -> ');
  const prompt = `
    Context: A student (Level: ${level}) is building a program using these cards: ${cardSequence}.
    Task: Suggest ONE single next logical card title to add. Keep it short.
    Response JSON: { "title": "Card Name", "reason": "Why" }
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
            title: { type: Type.STRING },
            reason: { type: Type.STRING }
          }
        }
      }
    });
    if (response.text) return JSON.parse(response.text);
    return { title: "Variable", reason: "Standard next step" };
  } catch (e) {
    return { title: "Loop", reason: "Try adding control flow" };
  }
};