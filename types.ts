export enum LevelType {
  ELEMENTARY = 'ELEMENTARY',
  MIDDLE = 'MIDDLE',
  HIGH = 'HIGH',
  UNIVERSITY = 'UNIVERSITY'
}

export enum CardCategory {
  INPUT = 'INPUT',
  PROCESS = 'PROCESS',
  OUTPUT = 'OUTPUT',
  CONTROL = 'CONTROL',
  DATA = 'DATA',
  AI = 'AI'
}

export interface CardData {
  id: string;
  type: CardCategory;
  title: string;
  icon: string;
  description: string;
  complexity: number; // 1-5, determines number of "holes" visually
  codeTemplate?: string; // Hint for the AI
  params?: Record<string, string | number>;
}

export interface DeckCard extends CardData {
  instanceId: string; // Unique ID for the card in the deck
}

export interface ExecutionResult {
  code: string;
  output: string;
  success: boolean;
  feedback: string;
  error?: string;
  executionTime?: number;
  memoryUsed?: number;
}

export interface LevelConfig {
  id: LevelType;
  title: string;
  description: string;
  icon: string;
  color: string;
  initialCards: CardData[];
}

export interface Subject {
  id: string;
  name: string;
  icon: string;
  description: string;
  level: LevelType;
  category: 'robotics' | 'art' | 'science' | 'games' | 'data' | 'web' | 'ai' | 'custom';
  keywords: string[];
  isCustom: boolean;
}

export interface Challenge {
  id: string;
  level: LevelType;
  subject: Subject;
  title: string;
  description: string;
  objectives: string[];
  expectedOutput: string;
  hints: string[];
  difficulty: number;
  category: 'algorithm' | 'data-processing' | 'control-flow' | 'ai-ml';
  createdAt: number;
}

export interface FeedbackAnalysis {
  success: boolean;
  feedback: string;
  suggestions: string[];
  nextSteps: string[];
  encouragement: string;
}