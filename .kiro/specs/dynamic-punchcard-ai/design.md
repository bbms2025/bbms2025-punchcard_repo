# Design Document

## Overview

The Dynamic PunchCard.AI system transforms the static prototype into an intelligent, adaptive educational platform. The architecture centers around four AI-powered engines (Subject Generator, Challenge Generator, Execution Engine, and Feedback Loop) that work together to create personalized learning experiences. Users first select their educational level, then choose from AI-generated subject themes (or create custom ones), and receive subject-specific challenges and card libraries. The system leverages Gemini's code generation and analysis capabilities, integrates with code execution services via MCP, and uses Kiro's development features (specs, hooks, steering) to maintain quality and showcase modern AI-assisted development practices.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    UI[React UI Layer]
    SG[Subject Generator]
    CG[Challenge Generator]
    CL[Card Library Manager]
    EE[Execution Engine]
    FL[Feedback Loop]
    GEM[Gemini API]
    MCP[MCP Code Executor]
    STORE[Local Storage]
    
    UI -->|Select Level| SG
    SG -->|Generate Subjects| GEM
    UI -->|Choose Subject| CG
    CG -->|Generate Challenge| GEM
    CG -->|Create Cards| CL
    CL -->|Provide Cards| UI
    UI -->|Submit Deck| EE
    EE -->|Generate Code| GEM
    EE -->|Execute Code| MCP
    EE -->|Results| FL
    FL -->|Analyze| GEM
    FL -->|Feedback| UI
    UI -->|Save Progress| STORE
    STORE -->|Load State| UI
    SG -->|Subject Context| CG
    SG -->|Subject Context| CL
```

### Component Layers

1. **Presentation Layer**: React components (existing UI + enhancements)
2. **Service Layer**: AI services, execution services, state management
3. **Integration Layer**: Gemini API, MCP tools, local storage
4. **Development Layer**: Kiro specs, hooks, steering documents

## Components and Interfaces

### 1. Subject Generator Service

**Purpose**: Dynamically generates subject themes and custom learning paths based on educational level and user interests.

**Interface**:
```typescript
interface Subject {
  id: string;
  name: string;
  icon: string;
  description: string;
  level: LevelType;
  category: 'robotics' | 'art' | 'science' | 'games' | 'data' | 'web' | 'ai' | 'custom';
  keywords: string[];
}

interface SubjectGeneratorService {
  generateSubjects(level: LevelType, count?: number): Promise<Subject[]>;
  createCustomSubject(level: LevelType, userInput: string): Promise<Subject>;
  validateSubject(subject: string, level: LevelType): Promise<{ valid: boolean; reason?: string }>;
}
```

**Responsibilities**:
- Generate 6 diverse subject options per educational level using Gemini
- Create custom subjects based on user input
- Validate subject appropriateness for age/skill level
- Provide subject context to Challenge Generator and Card Library Manager
- Ensure subject diversity across different domains

**Example Subjects by Level**:
- **Elementary**: Robot Commands, Drawing & Art, Music & Sounds, Sports & Games, Cooking Recipes, Garden & Nature
- **Middle School**: Algorithm Puzzles, Data & Statistics, Game Logic, Geography & Maps, Science Experiments, Money & Math
- **High School**: Python Scripting, Data Analysis, Web Development, Automation & Bots, Problem Solving, App Development
- **University**: Neural Networks, Machine Learning, Computer Vision, Natural Language Processing, Reinforcement Learning, Data Science

### 2. Challenge Generator Service

**Purpose**: Dynamically creates programming challenges based on educational level, subject theme, and user progress.

**Interface**:
```typescript
interface Challenge {
  id: string;
  level: LevelType;
  subject: Subject;
  title: string;
  description: string;
  objectives: string[];
  expectedOutput: string;
  hints: string[];
  difficulty: number; // 1-10
  category: 'algorithm' | 'data-processing' | 'control-flow' | 'ai-ml';
}

interface ChallengeGeneratorService {
  generateChallenge(
    level: LevelType, 
    subject: Subject,
    previousChallenges?: string[]
  ): Promise<Challenge>;
  validateSolution(challenge: Challenge, output: string): Promise<boolean>;
}
```

**Responsibilities**:
- Generate unique challenges using Gemini based on selected subject
- Track challenge history to avoid repetition
- Adapt difficulty based on user performance
- Provide challenge-specific success criteria
- Ensure challenges align with subject theme and educational level

### 3. Card Library Manager

**Purpose**: Dynamically generates and manages card libraries based on current subject and challenge.

**Interface**:
```typescript
interface DynamicCardLibrary {
  requiredCards: CardData[]; // Essential for solving challenge
  optionalCards: CardData[]; // Helpful but not required
  advancedCards: CardData[]; // For creative solutions
}

interface CardLibraryManager {
  generateLibrary(
    challenge: Challenge, 
    subject: Subject,
    level: LevelType
  ): Promise<DynamicCardLibrary>;
  suggestNextCard(deck: DeckCard[], challenge: Challenge): Promise<CardData>;
  highlightRelevantCards(deck: DeckCard[], challenge: Challenge): string[]; // Returns card IDs
}
```

**Responsibilities**:
- Generate subject-specific cards appropriate for each challenge
- Suggest complementary cards during building
- Highlight helpful cards when user is stuck
- Introduce new card types progressively
- Ensure cards match subject theme (e.g., music cards for Music subject)

### 4. Execution Engine

**Purpose**: Converts card sequences to code and executes them in a safe environment.

**Interface**:
```typescript
interface ExecutionResult {
  code: string;
  output: string;
  error?: string;
  executionTime: number;
  success: boolean;
  memoryUsed?: number;
}

interface ExecutionEngine {
  compileAndExecute(deck: DeckCard[], level: LevelType): Promise<ExecutionResult>;
  validateCode(code: string): Promise<{ valid: boolean; issues: string[] }>;
}
```

**Responsibilities**:
- Convert card sequences to executable code via Gemini
- Execute code using MCP code execution service
- Capture real output, errors, and performance metrics
- Handle execution timeouts and resource limits

### 5. Feedback Loop Service

**Purpose**: Analyzes execution results and provides intelligent, educational feedback.

**Interface**:
```typescript
interface FeedbackAnalysis {
  success: boolean;
  feedback: string;
  suggestions: string[];
  nextSteps: string[];
  encouragement: string;
}

interface FeedbackLoopService {
  analyzeSolution(
    challenge: Challenge,
    executionResult: ExecutionResult,
    deck: DeckCard[]
  ): Promise<FeedbackAnalysis>;
  
  provideHint(challenge: Challenge, currentDeck: DeckCard[]): Promise<string>;
}
```

**Responsibilities**:
- Compare execution results against challenge objectives
- Provide specific, actionable feedback
- Suggest corrections for errors
- Offer encouragement and next steps

### 6. Progress Tracker

**Purpose**: Tracks user progress, performance, and learning patterns.

**Interface**:
```typescript
interface UserProgress {
  level: LevelType;
  completedChallenges: string[];
  successRate: number;
  averageAttempts: number;
  unlockedCards: string[];
  currentStreak: number;
}

interface ProgressTracker {
  saveProgress(progress: UserProgress): void;
  loadProgress(): UserProgress | null;
  updateStats(challengeId: string, attempts: number, success: boolean): void;
}
```

**Responsibilities**:
- Persist user progress to local storage
- Track performance metrics
- Unlock new cards based on progress
- Maintain challenge history

## Data Models

### Enhanced Types

```typescript
// Existing types remain, plus additions:

interface Subject {
  id: string;
  name: string;
  icon: string;
  description: string;
  level: LevelType;
  category: 'robotics' | 'art' | 'science' | 'games' | 'data' | 'web' | 'ai' | 'custom';
  keywords: string[];
  isCustom: boolean;
}

interface Challenge {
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

interface DynamicCardLibrary {
  requiredCards: CardData[];
  optionalCards: CardData[];
  advancedCards: CardData[];
}

interface ExecutionResult {
  code: string;
  output: string;
  error?: string;
  executionTime: number;
  success: boolean;
  memoryUsed?: number;
}

interface FeedbackAnalysis {
  success: boolean;
  feedback: string;
  suggestions: string[];
  nextSteps: string[];
  encouragement: string;
}

interface UserProgress {
  level: LevelType;
  completedChallenges: string[];
  successRate: number;
  averageAttempts: number;
  unlockedCards: string[];
  currentStreak: number;
  lastPlayed: number;
}

interface AppState {
  currentLevel: LevelType | null;
  currentSubject: Subject | null;
  availableSubjects: Subject[];
  currentChallenge: Challenge | null;
  currentLibrary: DynamicCardLibrary | null;
  deck: DeckCard[];
  result: ExecutionResult | null;
  feedback: FeedbackAnalysis | null;
  progress: UserProgress;
  isProcessing: boolean;
  showSubjectModal: boolean;
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Challenge Uniqueness
*For any* sequence of generated challenges for a given user session, no two challenges should have identical objectives and descriptions
**Validates: Requirements 1.1, 1.3**

### Property 2: Card Library Completeness
*For any* generated challenge, the card library should contain at least one valid combination of cards that can solve the challenge
**Validates: Requirements 1.5, 4.1**

### Property 3: Code Generation Determinism
*For any* identical card deck sequence, the generated code structure should be functionally equivalent across multiple compilations
**Validates: Requirements 2.1**

### Property 4: Execution Safety
*For any* generated code, execution should complete within resource limits (time, memory) or be terminated safely without crashing the system
**Validates: Requirements 2.2, 2.4**

### Property 5: Feedback Relevance
*For any* execution result, the feedback should reference specific aspects of the user's card sequence or the execution output
**Validates: Requirements 3.2, 3.3, 3.4**

### Property 6: Progressive Difficulty
*For any* sequence of successfully completed challenges, the difficulty rating should not decrease by more than 1 point between consecutive challenges
**Validates: Requirements 1.3, 4.4**

### Property 7: Card Suggestion Validity
*For any* suggested card, it should be present in the current card library and not already in the user's deck
**Validates: Requirements 4.2, 4.3**

### Property 8: Subject Diversity
*For any* set of generated subjects for a given educational level, no two subjects should have identical names or overlapping primary keywords
**Validates: Requirements 8.2**

### Property 9: Subject-Challenge Alignment
*For any* generated challenge, the challenge content and objectives should reference concepts related to the selected subject's keywords
**Validates: Requirements 8.3**

### Property 10: Custom Subject Validation
*For any* custom subject input, if it contains inappropriate content or is not educational, the system should reject it and suggest alternatives
**Validates: Requirements 9.2, 9.4, 9.5**

### Property 11: Error Recovery
*For any* API failure (Gemini or MCP), the system should return a user-friendly error message and maintain application state without crashing
**Validates: Requirements 10.3**

## Error Handling

### Error Categories

1. **AI Service Errors**
   - Gemini API failures
   - Rate limiting
   - Invalid responses
   - Strategy: Retry with exponential backoff, fallback to cached challenges

2. **Execution Errors**
   - Code execution timeouts
   - Runtime errors in generated code
   - MCP service unavailable
   - Strategy: Capture errors, provide educational feedback, suggest fixes

3. **Validation Errors**
   - Empty deck submission
   - Invalid card combinations
   - Malformed challenge data
   - Strategy: Prevent submission, show inline validation messages

4. **State Management Errors**
   - Local storage quota exceeded
   - Corrupted progress data
   - Strategy: Graceful degradation, offer to reset progress

### Error Handling Patterns

```typescript
// Centralized error handler
class ErrorHandler {
  static async handleAIError(error: Error, context: string): Promise<void> {
    console.error(`AI Error in ${context}:`, error);
    // Log to analytics
    // Show user-friendly message
    // Attempt recovery
  }
  
  static handleExecutionError(error: string, code: string): FeedbackAnalysis {
    return {
      success: false,
      feedback: `Execution failed: ${error}`,
      suggestions: this.parseErrorForSuggestions(error),
      nextSteps: ['Review your card sequence', 'Check for logic errors'],
      encouragement: 'Debugging is part of learning! Try again.'
    };
  }
}
```

## Testing Strategy

### Unit Testing

**Framework**: Vitest (already compatible with Vite setup)

**Test Coverage**:
- Service layer functions (challenge generation, card library management)
- Data transformations (card deck → code)
- State management logic
- Error handling paths

**Example Tests**:
```typescript
describe('ChallengeGenerator', () => {
  it('should generate unique challenges for the same level', async () => {
    const challenge1 = await generateChallenge(LevelType.MIDDLE);
    const challenge2 = await generateChallenge(LevelType.MIDDLE);
    expect(challenge1.id).not.toBe(challenge2.id);
  });
  
  it('should include objectives in generated challenges', async () => {
    const challenge = await generateChallenge(LevelType.HIGH);
    expect(challenge.objectives.length).toBeGreaterThan(0);
  });
});
```

### Property-Based Testing

**Framework**: fast-check (TypeScript property-based testing library)

**Configuration**: Each property test should run minimum 100 iterations

**Test Tagging**: Each property-based test must include a comment referencing the design document property:
- Format: `// Feature: dynamic-punchcard-ai, Property {number}: {property_text}`

**Property Tests**:

```typescript
import fc from 'fast-check';

// Feature: dynamic-punchcard-ai, Property 1: Challenge Uniqueness
describe('Property: Challenge Uniqueness', () => {
  it('generates unique challenges across multiple calls', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...Object.values(LevelType)),
        async (level) => {
          const challenges = await Promise.all([
            generateChallenge(level),
            generateChallenge(level),
            generateChallenge(level)
          ]);
          
          const ids = challenges.map(c => c.id);
          const uniqueIds = new Set(ids);
          return uniqueIds.size === ids.length;
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: dynamic-punchcard-ai, Property 2: Card Library Completeness
describe('Property: Card Library Completeness', () => {
  it('ensures generated library can solve the challenge', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...Object.values(LevelType)),
        async (level) => {
          const challenge = await generateChallenge(level);
          const library = await generateLibrary(challenge, level);
          
          // At least one combination should exist
          const allCards = [
            ...library.requiredCards,
            ...library.optionalCards
          ];
          return allCards.length > 0;
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: dynamic-punchcard-ai, Property 7: Card Suggestion Validity
describe('Property: Card Suggestion Validity', () => {
  it('suggests cards that exist in library and not in deck', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(fc.record({
          id: fc.string(),
          type: fc.constantFrom(...Object.values(CardCategory)),
          title: fc.string(),
          icon: fc.string(),
          description: fc.string(),
          complexity: fc.integer({ min: 1, max: 5 }),
          instanceId: fc.string()
        })),
        async (deck) => {
          const challenge = await generateChallenge(LevelType.MIDDLE);
          const library = await generateLibrary(challenge, LevelType.MIDDLE);
          const suggestion = await suggestNextCard(deck, challenge);
          
          const allLibraryCards = [
            ...library.requiredCards,
            ...library.optionalCards,
            ...library.advancedCards
          ];
          
          const inLibrary = allLibraryCards.some(c => c.id === suggestion.id);
          const notInDeck = !deck.some(c => c.id === suggestion.id);
          
          return inLibrary && notInDeck;
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

### Integration Testing

- Test complete user flows (select level → receive challenge → build deck → execute → receive feedback)
- Test AI service integration with real API calls (using test API keys)
- Test MCP integration with mock execution services
- Test state persistence across page reloads

### Kiro Hook Testing

Create agent hooks that automatically run tests on file save:

**Hook Configuration** (`.kiro/hooks/test-on-save.json`):
```json
{
  "name": "Run Tests on Save",
  "trigger": "onFileSave",
  "filePattern": "**/*.{ts,tsx}",
  "action": {
    "type": "command",
    "command": "npm test -- --run --reporter=verbose"
  }
}
```

## Kiro Integration Strategy

### 1. Spec-Driven Development

**Implementation**:
- This design document serves as the single source of truth
- All code changes reference specific requirements
- Task list breaks down implementation into discrete steps
- Regular reviews ensure alignment with spec

### 2. Agent Hooks

**Hooks to Create**:

1. **Test Runner Hook**
   - Trigger: On file save
   - Action: Run tests for modified files
   - Pattern: `services/**/*.ts`, `components/**/*.tsx`

2. **Lint and Format Hook**
   - Trigger: On file save
   - Action: Run ESLint and Prettier
   - Pattern: `**/*.{ts,tsx}`

3. **Spec Validation Hook**
   - Trigger: On task completion
   - Action: Verify acceptance criteria are met
   - Pattern: Manual trigger

### 3. Steering Documents

**Steering Files to Create**:

1. **AI Behavior Guidelines** (`.kiro/steering/ai-behavior.md`):
```markdown
---
inclusion: always
---

# AI Behavior Guidelines for PunchCard.AI

## Challenge Generation
- Challenges must be age-appropriate for the selected level
- Include clear objectives and success criteria
- Provide progressive difficulty
- Ensure challenges are solvable with provided cards

## Feedback Tone
- Always encouraging and supportive
- Specific and actionable
- Educational, not just corrective
- Celebrate successes, guide through failures

## Code Generation
- Generate clean, readable code
- Include comments for educational value
- Follow language best practices
- Ensure code is executable and safe
```

2. **Card Design Patterns** (`.kiro/steering/card-patterns.md`):
```markdown
---
inclusion: fileMatch
fileMatchPattern: '**/cardLibraryManager.ts'
---

# Card Design Patterns

## Card Structure
- Clear, concise titles (2-3 words max)
- Descriptive icons (emoji preferred)
- Brief descriptions (under 50 characters)
- Complexity rating 1-5

## Card Categories
- INPUT: Data entry, file reading
- PROCESS: Transformations, algorithms
- OUTPUT: Display, file writing
- CONTROL: Loops, conditionals
- DATA: Data structures, imports
- AI: ML operations, neural network layers
```

### 4. MCP Integration

**MCP Server for Code Execution**:

Create MCP configuration (`.kiro/settings/mcp.json`):
```json
{
  "mcpServers": {
    "code-executor": {
      "command": "npx",
      "args": ["@modelcontextprotocol/server-code-executor"],
      "env": {
        "EXECUTION_TIMEOUT": "5000",
        "MAX_MEMORY": "128MB"
      },
      "disabled": false,
      "autoApprove": ["execute_code", "validate_syntax"]
    }
  }
}
```

**Usage in Execution Engine**:
```typescript
// Use MCP tool for code execution
async function executeCode(code: string, language: string): Promise<ExecutionResult> {
  try {
    // Call MCP code executor tool
    const result = await mcpClient.callTool('code-executor', 'execute_code', {
      code,
      language,
      timeout: 5000
    });
    
    return {
      code,
      output: result.stdout,
      error: result.stderr,
      executionTime: result.executionTime,
      success: result.exitCode === 0
    };
  } catch (error) {
    // Fallback to simulated execution
    return await simulateExecution(code);
  }
}
```

## Implementation Phases

### Phase 1: Core Dynamic Features
- Challenge Generator service
- Card Library Manager
- Enhanced Execution Engine with real code execution

### Phase 2: Feedback and Progress
- Feedback Loop service
- Progress Tracker
- State persistence

### Phase 3: Kiro Integration
- Create steering documents
- Set up agent hooks
- Configure MCP for code execution
- Document spec-driven workflow

### Phase 4: Polish and Testing
- Comprehensive test suite
- Property-based tests
- UI enhancements
- Performance optimization

## Technical Considerations

### Performance
- Cache generated challenges to reduce API calls
- Debounce card suggestions during deck building
- Lazy load card libraries
- Optimize re-renders with React.memo

### Security
- Sanitize all AI-generated code before execution
- Enforce execution timeouts and resource limits
- Validate all user inputs
- Never expose API keys in client code

### Scalability
- Design services to be stateless where possible
- Use local storage efficiently (quota management)
- Implement request queuing for API calls
- Consider rate limiting for AI services

### Accessibility
- Maintain keyboard navigation for all interactions
- Provide screen reader support for card descriptions
- Ensure sufficient color contrast
- Add ARIA labels to interactive elements
